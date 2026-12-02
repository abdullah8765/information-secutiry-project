import { BenchmarkingService } from './benchmarking.service';
describe('Benchmark bounds',()=>{it('rejects excessive or unsupported workloads',async()=>{const service=new BenchmarkingService();await expect(service.compare('P-521',1)).rejects.toThrow();await expect(service.compare('P-256',100)).rejects.toThrow();});});
