import { DeploymentManager, HealthMonitor } from '@eco/orchestration';

export const deploymentManager = new DeploymentManager();
export const healthMonitor = new HealthMonitor();

export async function getDeployments() {
  return await deploymentManager.getDeployments();
}

export async function createDeployment(config: any) {
  return await deploymentManager.deployCluster(config);
}

export async function getHealth(deploymentId: string) {
  return await healthMonitor.getAgentHealth(deploymentId);
}
