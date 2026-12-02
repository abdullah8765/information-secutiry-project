import { Injectable } from '@nestjs/common';
import { createPublicKey } from 'node:crypto';
import { CURVES, importPrivate, importPublic, keyCurve, makePair } from '../../common/crypto';
@Injectable() export class KeysService {
  curves() { return Object.entries(CURVES).map(([name, openssl]) => ({ name, openssl, bits: name === 'P-384' ? 384 : name === 'P-521' ? 521 : 256 })); }
  generate(curve = 'P-256') {
    const start = performance.now(); const pair = makePair(curve);
    const jwk = createPublicKey(pair.publicKey).export({ format: 'jwk' });
    return { ...pair, coordinates: { x: jwk.x, y: jwk.y }, bits: this.curves().find(c => c.name === curve)?.bits, durationMs: performance.now() - start };
  }
  validate(pem: string, type: 'public' | 'private') {
    const key = type === 'public' ? importPublic(pem) : importPrivate(pem);
    return { valid: true, curve: keyCurve(key), type };
  }
}
