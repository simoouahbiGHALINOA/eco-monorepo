export interface CpuClusterNode {
  id: string;
  status: 'online' | 'offline' | 'maintenance';
  capacity: any;
}

export class CpuCluster {
  nodes: CpuClusterNode[] = [];
  async provisionNode(): Promise<void> {
    console.log('Provisioning CPU node...');
  }
}
