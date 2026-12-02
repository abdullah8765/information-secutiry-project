import { Injectable } from '@nestjs/common';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { aesKey, derive, importPrivate, importPublic, makePair } from '../../common/crypto';
@Injectable() export class KeyExchangeService {
  derive(privatePem: string, publicPem: string, reveal = false) {
    const start = performance.now(); const secret = derive(importPrivate(privatePem), importPublic(publicPem)); const salt = randomBytes(16);
    return { derivedKeyPreview: reveal ? aesKey(secret, salt).toString('base64') : undefined, salt: salt.toString('base64'), sharedSecretPreview: reveal ? secret.toString('hex') : undefined, durationMs: performance.now() - start };
  }
  simulate(curve = 'P-256', reveal = false) {
    const alice = makePair(curve), bob = makePair(curve);
    const a = derive(importPrivate(alice.privateKey), importPublic(bob.publicKey));
    const b = derive(importPrivate(bob.privateKey), importPublic(alice.publicKey));
    const salt = randomBytes(16);
    return { alice, bob, match: timingSafeEqual(a, b), salt: salt.toString('base64'), derivedKeyMatch: timingSafeEqual(aesKey(a, salt), aesKey(b, salt)), sharedSecretPreview: reveal ? a.toString('hex') : undefined };
  }
}
