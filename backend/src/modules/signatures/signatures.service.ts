import { Injectable } from '@nestjs/common';
import { createHash, sign, verify } from 'node:crypto';
import { importPrivate, importPublic, keyCurve, makePair, strictBase64 } from '../../common/crypto';
@Injectable() export class SignaturesService {
  generateKeys(curve = 'P-256') { return makePair(curve); }
  sign(message: string, privatePem: string) {
    const start = performance.now(); const key = importPrivate(privatePem); const bytes = Buffer.from(message, 'utf8');
    const digestAlgorithm = keyCurve(key) === 'P-384' ? 'sha384' : keyCurve(key) === 'P-521' ? 'sha512' : 'sha256';
    const digest = createHash(digestAlgorithm).update(bytes).digest('hex');
    const signature = sign(digestAlgorithm, bytes, key).toString('base64');
    return { digestAlgorithm, digest, signature, durationMs: performance.now() - start };
  }
  verify(message: string, signature: string, publicPem: string) {
    const start = performance.now(); const key = importPublic(publicPem);
    const digestAlgorithm = keyCurve(key) === 'P-384' ? 'sha384' : keyCurve(key) === 'P-521' ? 'sha512' : 'sha256';
    const valid = verify(digestAlgorithm, Buffer.from(message, 'utf8'), key, strictBase64(signature));
    return { valid, durationMs: performance.now() - start };
  }
}
