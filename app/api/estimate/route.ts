
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const CONFIG = {
  targetUtilisation: 0.70,
  hoursPerDay: 24,
  daysPerMonth: 30,
  hoursPerMonth: 720,
  storagePerGb: 2,
  dataOutPerGb: 5,
  reservedDiscount: 0.40,

  vm: {
    small: { hourly: 4, capacity: 100 },
    medium: { hourly: 8, capacity: 200 },
    large: { hourly: 16, capacity: 400 },
  },

  paas: {
    hourly: 6,
    capacity: 150,
  },

  saasPerUser: 150,

  onPremise: {
    upfront: 240000,
    months: 36,
    upkeep: 3000,
    capacity: 400,
  },
};

type WorkloadInput = {
  name?: string;
  users: number;
  traffic: number[];
  storageGb: number;
  dataOutGb: number;
  osControl?: boolean;
  campusData?: boolean;
};

function isValidInput(data: unknown): data is WorkloadInput {
  if (!data || typeof data !== 'object') return false;

  const input = data as Record<string, unknown>;

  return (
    typeof input.users === 'number' &&
    Number.isFinite(input.users) &&
    input.users >= 1 &&
    typeof input.storageGb === 'number' &&
    Number.isFinite(input.storageGb) &&
    input.storageGb >= 0 &&
    typeof input.dataOutGb === 'number' &&
    Number.isFinite(input.dataOutGb) &&
    input.dataOutGb >= 0 &&
    Array.isArray(input.traffic) &&
    input.traffic.length === 24 &&
    input.traffic.every(
      (value) =>
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= 0
    ) &&
    (input.osControl === undefined ||
      typeof input.osControl === 'boolean') &&
    (input.campusData === undefined ||
      typeof input.campusData === 'boolean')
  );
}

function requiredInstances(rps: number, capacity: number) {
  return Math.max(
    1,
    Math.ceil(rps / (capacity * CONFIG.targetUtilisation))
  );
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (!isValidInput(body)) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Invalid workload. Provide valid users, storageGb, dataOutGb and exactly 24 non-negative traffic values.',
        },
        { status: 400 }
      );
    }

    const input = body;

    const peakTraffic = Math.max(...input.traffic);

    // Common monthly costs
    const storageCost =
      input.storageGb * CONFIG.storagePerGb;

    const transferCost =
      input.dataOutGb * CONFIG.dataOutPerGb;

    // Select smallest VM size based on 70% target utilisation
    const vmSize =
      peakTraffic <= CONFIG.vm.small.capacity * CONFIG.targetUtilisation
        ? 'small'
        : peakTraffic <= CONFIG.vm.medium.capacity * CONFIG.targetUtilisation
          ? 'medium'
          : 'large';

    const selectedVm = CONFIG.vm[vmSize];

    // Daily IaaS instance requirement
    const hourlyInstances = input.traffic.map((rps) =>
      requiredInstances(rps, selectedVm.capacity)
    );

    const dailyInstanceHours = hourlyInstances.reduce(
      (sum, count) => sum + count,
      0
    );

    // Convert one-day traffic pattern into a 30-day billing month
    const monthlyInstanceHours =
      dailyInstanceHours * CONFIG.daysPerMonth;

    const onDemandCompute =
      monthlyInstanceHours * selectedVm.hourly;

    // Reserved IaaS is charged for all 720 hours
    const reservedPeakInstances = Math.max(...hourlyInstances);

    const reservedCompute =
      reservedPeakInstances *
      selectedVm.hourly *
      CONFIG.hoursPerMonth *
      (1 - CONFIG.reservedDiscount);

    // PaaS monthly compute cost
    const paasHourlyInstances = input.traffic.map((rps) =>
      requiredInstances(rps, CONFIG.paas.capacity)
    );

    const paasDailyInstanceHours = paasHourlyInstances.reduce(
      (sum, count) => sum + count,
      0
    );

    const paasMonthlyInstanceHours =
      paasDailyInstanceHours * CONFIG.daysPerMonth;

    const paasCompute =
      paasMonthlyInstanceHours * CONFIG.paas.hourly;

    // SaaS monthly per-user cost
    const saasCompute =
      input.users * CONFIG.saasPerUser;

    // On-premise monthly amortised cost + upkeep
    const onPremiseCompute =
      CONFIG.onPremise.upfront / CONFIG.onPremise.months +
      CONFIG.onPremise.upkeep;

    const commonCosts = {
      storage: storageCost,
      dataOut: transferCost,
    };

    const options = [
      {
        model: 'On-demand IaaS',
        compute: onDemandCompute,
        ...commonCosts,
        total: onDemandCompute + storageCost + transferCost,
      },
      {
        model: 'Reserved IaaS',
        compute: reservedCompute,
        ...commonCosts,
        total: reservedCompute + storageCost + transferCost,
      },
      {
        model: 'PaaS',
        compute: paasCompute,
        ...commonCosts,
        total: paasCompute + storageCost + transferCost,
      },
      {
        model: 'SaaS',
        compute: saasCompute,
        ...commonCosts,
        total: saasCompute + storageCost + transferCost,
      },
      {
        model: 'On-premise',
        compute: onPremiseCompute,
        ...commonCosts,
        total: onPremiseCompute + storageCost + transferCost,
      },
    ];

    const cheapest = options.reduce((best, current) =>
      current.total < best.total ? current : best
    );

    return NextResponse.json({
      success: true,

      workload: {
        name: input.name ?? 'Custom workload',
        users: input.users,
        peakTraffic,
        storageGb: input.storageGb,
        dataOutGb: input.dataOutGb,
        osControl: input.osControl ?? false,
        campusData: input.campusData ?? false,
      },

      systemParameters: {
        targetUtilisation: CONFIG.targetUtilisation,
        minimumInstances: 1,
        scaleUpDelayHours: 1,
        billingHours: CONFIG.hoursPerMonth,
        billingDays: CONFIG.daysPerMonth,
      },

      calculation: {
        selectedVm: vmSize,
        vmCapacityRps: selectedVm.capacity,
        hourlyInstances,
        dailyInstanceHours,
        monthlyInstanceHours,
        reservedPeakInstances,
        paasHourlyInstances,
        paasDailyInstanceHours,
        paasMonthlyInstanceHours,
      },

      costComparison: options,
      cheapestOption: cheapest,

      currency: 'INR',
      billingPeriod: '30 days',
    });
  } catch (error) {
    console.error('Estimate API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Unable to calculate the workload estimate.',
      },
      { status: 500 }
    );
  }
}
