
import { CLOUD_CONFIG } from '@/config/cloud';

export interface CostInput {
  users: number;
  storageGb: number;
  dataOutGb: number;
  traffic: number[];
}

export interface CostBreakdown {
  model: string;
  compute: number;
  storage: number;
  dataTransfer: number;
  total: number;
  details: string;
}

export interface CostComparison {
  onDemandIaaS: CostBreakdown;
  reservedIaaS: CostBreakdown;
  paas: CostBreakdown;
  saas: CostBreakdown;
  onPremise: CostBreakdown;
  cheapestModel: string;
  monthlySavings: number;
}

const roundCost = (value: number) =>
  Math.round(value * 100) / 100;

const getRequiredInstances = (
  traffic: number,
  capacity: number
) => {
  const usableCapacity =
    capacity * CLOUD_CONFIG.targetUtilisation;

  return Math.max(
    CLOUD_CONFIG.minimumInstances,
    Math.ceil(traffic / usableCapacity)
  );
};

export function calculateCosts(
  input: CostInput
): CostComparison {
  if (
    !Array.isArray(input.traffic) ||
    input.traffic.length !== CLOUD_CONFIG.hoursPerDay
  ) {
    throw new Error('Traffic must contain exactly 24 hourly values.');
  }

  const users = Math.max(1, input.users);
  const storageGb = Math.max(0, input.storageGb);
  const dataOutGb = Math.max(0, input.dataOutGb);

  const traffic = input.traffic.map((value) => {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error('Traffic values must be valid non-negative numbers.');
    }
    return value;
  });

  const peakTraffic = Math.max(...traffic);

  const storage =
    storageGb * CLOUD_CONFIG.rates.storagePerGbMonth;

  const dataTransfer =
    dataOutGb * CLOUD_CONFIG.rates.dataOutPerGb;

  const commonCosts = storage + dataTransfer;

  // 1. On-demand IaaS
  // Traffic changes hourly, so instance count is calculated
  // separately for every hour and repeated for 30 days.

  const vmOptions = [
    CLOUD_CONFIG.rates.vmSmall,
    CLOUD_CONFIG.rates.vmMedium,
    CLOUD_CONFIG.rates.vmLarge,
  ];

  const onDemandOptions = vmOptions.map((vm) => {
    const dailyCompute = traffic.reduce((sum, rps) => {
      const instances = getRequiredInstances(
        rps,
        vm.capacityRps
      );

      return sum + instances * vm.hourly;
    }, 0);

    return {
      label: vm.label,
      compute: dailyCompute * CLOUD_CONFIG.daysPerMonth,
    };
  });

  const bestOnDemand = onDemandOptions.reduce((best, current) =>
    current.compute < best.compute ? current : best
  );

  const onDemandIaaS: CostBreakdown = {
    model: `On-demand IaaS (${bestOnDemand.label})`,
    compute: roundCost(bestOnDemand.compute),
    storage: roundCost(storage),
    dataTransfer: roundCost(dataTransfer),
    total: roundCost(bestOnDemand.compute + commonCosts),
    details:
      'Hourly instances are calculated from traffic and repeated across a 30-day month.',
  };

  // 2. Reserved IaaS
  // Reserved instances are paid for all 720 hours.
  // Peak capacity is provisioned for the full month.

  const reservedOptions = vmOptions.map((vm) => {
    const peakInstances = getRequiredInstances(
      peakTraffic,
      vm.capacityRps
    );

    const compute =
      peakInstances *
      vm.hourly *
      CLOUD_CONFIG.hoursPerMonth *
      (1 - CLOUD_CONFIG.rates.reservedDiscount);

    return {
      label: vm.label,
      compute,
      peakInstances,
    };
  });

  const bestReserved = reservedOptions.reduce((best, current) =>
    current.compute < best.compute ? current : best
  );

  const reservedIaaS: CostBreakdown = {
    model: `Reserved IaaS (${bestReserved.label})`,
    compute: roundCost(bestReserved.compute),
    storage: roundCost(storage),
    dataTransfer: roundCost(dataTransfer),
    total: roundCost(bestReserved.compute + commonCosts),
    details:
      `Full-month reservation for ${bestReserved.peakInstances} peak instances, with 40% discount.`,
  };

  // 3. PaaS
  // Managed app instances scale according to hourly traffic.

  const paasRate = CLOUD_CONFIG.rates.paas;

  const paasDailyCompute = traffic.reduce((sum, rps) => {
    const instances = getRequiredInstances(
      rps,
      paasRate.capacityRps
    );

    return sum + instances * paasRate.hourly;
  }, 0);

  const paasCompute =
    paasDailyCompute * CLOUD_CONFIG.daysPerMonth;

  const paas: CostBreakdown = {
    model: 'PaaS',
    compute: roundCost(paasCompute),
    storage: roundCost(storage),
    dataTransfer: roundCost(dataTransfer),
    total: roundCost(paasCompute + commonCosts),
    details:
      'PaaS instances are calculated hourly using 70% target utilisation.',
  };

  // 4. SaaS
  // SaaS has unlimited capacity according to the rate card.

  const saasCompute =
    users * CLOUD_CONFIG.rates.saasPerUserMonthly;

  const saas: CostBreakdown = {
    model: 'SaaS',
    compute: roundCost(saasCompute),
    storage: roundCost(storage),
    dataTransfer: roundCost(dataTransfer),
    total: roundCost(saasCompute + commonCosts),
    details:
      'SaaS is charged per user per month and has unlimited capacity.',
  };

  // 5. On-premise
  // One-time server cost is amortised over 36 months.

  const onPremiseRate = CLOUD_CONFIG.rates.onPremise;

  const requiredServers = getRequiredInstances(
    peakTraffic,
    onPremiseRate.capacityRps
  );

  const monthlyServerCost =
    requiredServers *
    (
      onPremiseRate.upfront /
        onPremiseRate.amortisationMonths +
      onPremiseRate.monthlyUpkeep
    );

  const onPremise: CostBreakdown = {
    model: 'On-premise',
    compute: roundCost(monthlyServerCost),
    storage: roundCost(storage),
    dataTransfer: roundCost(dataTransfer),
    total: roundCost(monthlyServerCost + commonCosts),
    details:
      `Monthly amortised server cost and upkeep for ${requiredServers} server(s).`,
  };

  const allModels = [
    onDemandIaaS,
    reservedIaaS,
    paas,
    saas,
    onPremise,
  ];

  const cheapest = allModels.reduce((best, current) =>
    current.total < best.total ? current : best
  );

  const highestCost = Math.max(
    ...allModels.map((item) => item.total)
  );

  return {
    onDemandIaaS,
    reservedIaaS,
    paas,
    saas,
    onPremise,
    cheapestModel: cheapest.model,
    monthlySavings: roundCost(highestCost - cheapest.total),
  };
}
