import { BadRequestException } from '@nestjs/common';
import { createPrivateKey, createPublicKey, diffieHellman, generateKeyPairSync, hkdfSync, KeyObject, randomBytes } from 'node:crypto';

export const CURVES = { 'P-256': 'prime256v1', 'P-384': 'secp384r1', 'P-521': 'secp521r1', secp256k1: 'secp256k1' } as const;
export type Curve = keyof typeof CURVES;
export const curveNames = Object.keys(CURVES) as Curve[];
export function namedCurve(curve: string): string {
  if (!(curve in CURVES)) throw new BadRequestException('Unsupported elliptic curve');
  return CURVES[curve as Curve];
}
export function makePair(curve = 'P-256') {
  const pair = generateKeyPairSync('ec', { namedCurve: namedCurve(curve), publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
  return { curve, publicKey: pair.publicKey, privateKey: pair.privateKey };
}
export function importPublic(pem: string): KeyObject {
  try {
    if (typeof pem !== 'string' || pem.length > 10000) throw Error();
    const key = createPublicKey(pem);
    if (key.asymmetricKeyType !== 'ec' || !Object.values(CURVES).includes(key.asymmetricKeyDetails?.namedCurve as any)) throw Error();
    return key;
  } catch { throw new BadRequestException('Invalid or unsupported EC public key'); }
}
export function importPrivate(pem: string): KeyObject {
  try {
    if (typeof pem !== 'string' || pem.length > 10000) throw Error();
    const key = createPrivateKey(pem);
    if (key.asymmetricKeyType !== 'ec' || !Object.values(CURVES).includes(key.asymmetricKeyDetails?.namedCurve as any)) throw Error();
    return key;
  } catch { throw new BadRequestException('Invalid or unsupported EC private key'); }
}
export function keyCurve(key: KeyObject): Curve {
  const name = key.asymmetricKeyDetails?.namedCurve;
  const found = curveNames.find(c => CURVES[c] === name);
  if (!found) throw new BadRequestException('Unsupported elliptic curve');
  return found;
}
export function derive(privateKey: KeyObject, publicKey: KeyObject): Buffer {
  if (keyCurve(privateKey) !== keyCurve(publicKey)) throw new BadRequestException('Key curves do not match');
  try { return diffieHellman({ privateKey, publicKey }); }
  catch { throw new BadRequestException('ECDH key agreement failed'); }
}
export function aesKey(secret: Buffer, salt: Buffer): Buffer {
  return Buffer.from(hkdfSync('sha256', secret, salt, Buffer.from('EllipticSecure/v1/AES-256-GCM'), 32));
}
export function strictBase64(value: string, bytes?: number): Buffer {
  if (typeof value !== 'string' || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) throw new BadRequestException('Invalid Base64 data');
  const data = Buffer.from(value, 'base64');
  if (bytes !== undefined && data.length !== bytes) throw new BadRequestException('Invalid binary field length');
  return data;
}
export const nonce = () => randomBytes(12);
