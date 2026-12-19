
import { CLOUD_CONFIG } from '@/config/cloud';

export type ServiceModel = 'IaaS' | 'PaaS' | 'SaaS';

export type DeploymentModel =
  | 'Public Cloud'
  | 'Private Cloud'
  | 'Hybrid Cloud'
  | 'Community Cloud';

export interface RecommendationInput {
  users: number;
  storageGb: number;
  dataOutGb: number;
  traffic: number[];
  osControl: boolean;
  campusData: boolean;
  template: 'custom' | 'college' | 'food';
}

export interface RecommendationResult {
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  serviceReason: string;
  deploymentReason: string;
  considerations: string[];
}

export function getRecommendation(
  input: RecommendationInput
): RecommendationResult {
  // Service model recommendation
  let serviceModel: ServiceModel;
  let serviceReason: string;

  if (input.osControl) {
    serviceModel = 'IaaS';
    serviceReason =
      'IaaS is recommended because the workload requires operating-system-level control.';
  } else if (
    input.template === 'college' ||
    input.template === 'food'
  ) {
    serviceModel = 'SaaS';
    serviceReason =
      'SaaS is recommended as a standard college ERP or food-delivery workload can use ready-made software without managing infrastructure.';
  } else {
    serviceModel = 'PaaS';
    serviceReason =
      'PaaS is recommended for a custom application because it provides a managed platform without requiring operating-system management.';
  }

  // Deployment model recommendation
  let deploymentModel: DeploymentModel;
  let deploymentReason: string;

  if (input.campusData) {
    deploymentModel = 'Private Cloud';
    deploymentReason =
      'Private Cloud is recommended because the workload requires data to remain on campus.';
  } else {
    deploymentModel = 'Public Cloud';
    deploymentReason =
      'Public Cloud is recommended because no campus-only data restriction was specified.';
  }

  const considerations: string[] = [];

  if (input.users > 1000) {
    considerations.push(
      'Large user base: evaluate scalability and capacity before deployment.'
    );
  }

  if (input.storageGb > 500) {
    considerations.push(
      'High storage requirement: compare storage costs carefully.'
    );
  }

  if (input.dataOutGb > 500) {
    considerations.push(
      'High data transfer: outbound data charges may significantly affect monthly cost.'
    );
  }

  const peakTraffic = Math.max(...input.traffic, 0);

  if (peakTraffic >= 80) {
    considerations.push(
      'High peak traffic: evaluate autoscaling to handle traffic spikes.'
    );
  }

  considerations.push(
    `Target instance utilisation is ${CLOUD_CONFIG.targetUtilisation * 100}%.`
  );

  return {
    serviceModel,
    deploymentModel,
    serviceReason,
    deploymentReason,
    considerations,
  };
}