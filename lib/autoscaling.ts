
import { CLOUD_CONFIG } from '@/config/cloud';

export interface AutoScalingHour {
  hour: string;
  traffic: number;
  requiredInstances: number;
  availableInstances: number;
  fixedInstances: number;
  capacityRps: number;
  slaBreach: boolean;
}

export interface AutoScalingResult {
  hourlyData: AutoScalingHour[];
  peakInstances: number;
  totalRequiredInstanceHours: number;
  totalAutoscaledInstanceHours: number;
  totalFixedInstanceHours: number;
  overProvisioningWastePercent: number;
  fixedMonthlyCost: number;
  autoscaledMonthlyCost: number;
  moneySaved: number;
  slaBreachHours: number;
  totalUnservedRpsHours: number;
}

export function simulateAutoScaling(
  traffic: number[]
): AutoScalingResult {
  if (
    !Array.isArray(traffic) ||
    traffic.length !== CLOUD_CONFIG.hoursPerDay
  ) {
    throw new Error('Traffic must contain exactly 24 hourly values.');
  }

  for (const value of traffic) {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error('Traffic must contain valid non-negative numbers.');
    }
  }

  const vm = CLOUD_CONFIG.rates.vmLarge;
  const targetUtilisation = CLOUD_CONFIG.targetUtilisation;
  const minimumInstances = CLOUD_CONFIG.minimumInstances;
  const scaleUpDelay = CLOUD_CONFIG.scaleUpDelayHours;

  const getRequiredInstances = (rps: number) =>
    Math.max(
      minimumInstances,
      Math.ceil(rps / (vm.capacityRps * targetUtilisation))
    );

  const requiredCounts = traffic.map(getRequiredInstances);
  const peakInstances = Math.max(...requiredCounts);

  const hourlyData: AutoScalingHour[] = traffic.map((rps, index) => {
    const requiredInstances = requiredCounts[index];

    // New instances requested in an hour become available
    // after the configured scale-up delay.
    let availableInstances: number;

    if (index < scaleUpDelay) {
      availableInstances = minimumInstances;
    } else {
      const previousRequired =
        requiredCounts[index - scaleUpDelay];

      // Scale-up is delayed. Scale-down can happen immediately.
      availableInstances = Math.max(
        minimumInstances,
        Math.min(requiredInstances, previousRequired)
      );
    }

    const availableCapacity =
      availableInstances *
      vm.capacityRps *
      targetUtilisation;

    return {
      hour: `${String(index).padStart(2, '0')}:00`,
      traffic: rps,
      requiredInstances,
      availableInstances,
      fixedInstances: peakInstances,
      capacityRps: availableCapacity,
      slaBreach: rps > availableCapacity,
    };
  });

  const totalRequiredInstanceHours = requiredCounts.reduce(
    (sum, count) => sum + count,
    0
  );

  const totalAutoscaledInstanceHours = hourlyData.reduce(
    (sum, item) => sum + item.availableInstances,
    0
  );

  const totalFixedInstanceHours =
    peakInstances * CLOUD_CONFIG.hoursPerDay;

  const overProvisioningWastePercent =
    totalFixedInstanceHours === 0
      ? 0
      : (
          (totalFixedInstanceHours -
            totalRequiredInstanceHours) /
          totalFixedInstanceHours
        ) * 100;

  const fixedMonthlyCost =
    totalFixedInstanceHours *
    vm.hourly *
    CLOUD_CONFIG.daysPerMonth;

  const autoscaledMonthlyCost =
    totalAutoscaledInstanceHours *
    vm.hourly *
    CLOUD_CONFIG.daysPerMonth;

  const slaBreachHours = hourlyData.filter(
    (item) => item.slaBreach
  ).length;

  const totalUnservedRpsHours = hourlyData.reduce(
    (sum, item) => {
      const availableCapacity =
        item.availableInstances *
        vm.capacityRps *
        targetUtilisation;

      return sum + Math.max(0, item.traffic - availableCapacity);
    },
    0
  );

  return {
    hourlyData,
    peakInstances,
    totalRequiredInstanceHours,
    totalAutoscaledInstanceHours,
    totalFixedInstanceHours,
    overProvisioningWastePercent:
      Math.round(overProvisioningWastePercent * 100) / 100,
    fixedMonthlyCost:
      Math.round(fixedMonthlyCost * 100) / 100,
    autoscaledMonthlyCost:
      Math.round(autoscaledMonthlyCost * 100) / 100,
    moneySaved:
      Math.round(
        (fixedMonthlyCost - autoscaledMonthlyCost) * 100
      ) / 100,
    slaBreachHours,
    totalUnservedRpsHours,
  };
}