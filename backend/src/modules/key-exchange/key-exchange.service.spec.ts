import { KeyExchangeService } from './key-exchange.service';
describe('ECDH',()=>{it('derives matching secrets and HKDF keys',()=>{const result=new KeyExchangeService().simulate('P-256',true);expect(result.match).toBe(true);expect(result.derivedKeyMatch).toBe(true);expect(result.sharedSecretPreview).toMatch(/^[a-f0-9]+$/);});});
