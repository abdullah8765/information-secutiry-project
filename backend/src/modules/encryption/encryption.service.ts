import { BadRequestException, Injectable } from '@nestjs/common';
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { aesKey, derive, importPrivate, importPublic, keyCurve, makePair, strictBase64 } from '../../common/crypto';
export interface Envelope { version: 1; algorithm: 'ECDH-HKDF-SHA256-AES-256-GCM'; curve: string; ephemeralPublicKey: string; salt: string; nonce: string; tag: string; ciphertext: string; }
const algorithm = 'ECDH-HKDF-SHA256-AES-256-GCM' as const;
function aad(e: Envelope): Buffer { return Buffer.from(JSON.stringify({ version: e.version, algorithm: e.algorithm, curve: e.curve, ephemeralPublicKey: e.ephemeralPublicKey, salt: e.salt, nonce: e.nonce })); }
@Injectable() export class EncryptionService {
  encryptBytes(bytes: Buffer, recipientPem: string): Envelope {
    const recipient = importPublic(recipientPem); const curve = keyCurve(recipient); const ephemeral = makePair(curve);
    const salt = randomBytes(16), iv = randomBytes(12);
    const envelope: Envelope = { version: 1, algorithm, curve, ephemeralPublicKey: ephemeral.publicKey, salt: salt.toString('base64'), nonce: iv.toString('base64'), tag: '', ciphertext: '' };
    const key = aesKey(derive(importPrivate(ephemeral.privateKey), recipient), salt);
    const cipher = createCipheriv('aes-256-gcm', key, iv); cipher.setAAD(aad(envelope));
    envelope.ciphertext = Buffer.concat([cipher.update(bytes), cipher.final()]).toString('base64');
    envelope.tag = cipher.getAuthTag().toString('base64'); key.fill(0); return envelope;
  }
  decryptBytes(e: Envelope, recipientPem: string): Buffer {
    if (!e || e.version !== 1 || e.algorithm !== algorithm || typeof e.ephemeralPublicKey !== 'string' || typeof e.curve !== 'string') throw new BadRequestException('Malformed encryption envelope');
    const privateKey = importPrivate(recipientPem), ephemeral = importPublic(e.ephemeralPublicKey);
    if (keyCurve(privateKey) !== e.curve || keyCurve(ephemeral) !== e.curve) throw new BadRequestException('Envelope curve does not match keys');
    const salt = strictBase64(e.salt, 16), iv = strictBase64(e.nonce, 12), tag = strictBase64(e.tag, 16), ciphertext = strictBase64(e.ciphertext);
    const key = aesKey(derive(privateKey, ephemeral), salt);
    try { const decipher = createDecipheriv('aes-256-gcm', key, iv); decipher.setAAD(aad(e)); decipher.setAuthTag(tag); return Buffer.concat([decipher.update(ciphertext), decipher.final()]); }
    catch { throw new BadRequestException('Authenticated decryption failed: incorrect key or modified data'); }
    finally { key.fill(0); }
  }
  encrypt(plaintext: string, publicKey: string) {
    if (!plaintext?.trim()) throw new BadRequestException('Plaintext is required');
    const start = performance.now(); const input = Buffer.from(plaintext, 'utf8'); const envelope = this.encryptBytes(input, publicKey);
    return { envelope, durationMs: performance.now() - start, inputBytes: input.length, outputBytes: Buffer.byteLength(JSON.stringify(envelope)) };
  }
  decrypt(envelope: Envelope, privateKey: string) {
    const start = performance.now(); const result = this.decryptBytes(envelope, privateKey);
    return { plaintext: result.toString('utf8'), durationMs: performance.now() - start, outputBytes: result.length };
  }
}
