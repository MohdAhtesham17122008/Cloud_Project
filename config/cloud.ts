/**
 * CloudWise hackathon constants.
 * Keep all problem-statement system parameters and fictional rates here.
 * Currency: INR. Billing month: 30 days / 720 hours.
 */
export const CLOUD_CONFIG = {
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  hoursPerDay: 24,
  daysPerMonth: 30,
  hoursPerMonth: 720,
  rates: {
    vmSmall: { label: 'IaaS VM Small', hourly: 4, capacityRps: 100, vcpu: 2, memoryGb: 4 },
    vmMedium: { label: 'IaaS VM Medium', hourly: 8, capacityRps: 200, vcpu: 4, memoryGb: 8 },
    vmLarge: { label: 'IaaS VM Large', hourly: 16, capacityRps: 400, vcpu: 8, memoryGb: 16 },
    reservedDiscount: 0.40,
    paas: { label: 'PaaS app instance', hourly: 6, capacityRps: 150 },
    saasPerUserMonthly: 150,
    onPremise: { upfront: 240000, amortisationMonths: 36, monthlyUpkeep: 3000, capacityRps: 400 },
    storagePerGbMonth: 2,
    dataOutPerGb: 5,
  },
} as const;

export type CloudConfig = typeof CLOUD_CONFIG;
