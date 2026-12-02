# Cryptography and mathematics

## Standardized curves

Node.js OpenSSL provides P-256 (`prime256v1`), P-384 (`secp384r1`), P-521 (`secp521r1`), and, when available, secp256k1. The private key is a secret scalar. The public key is the corresponding curve point. Actual cryptographic operations use Node.js crypto, never the toy arithmetic module.

## ECDH and hybrid encryption

Alice's private key with Bob's public key produces the same ECDH secret as Bob's private key with Alice's public key. ECDH alone does not verify identity. This toolkit uses HKDF-SHA256 with a fresh 16-byte salt and a context string to derive a 32-byte key. A new ephemeral key pair, salt, and 12-byte AES-GCM nonce are created for each encryption. AES-256-GCM encrypts bytes and produces a 16-byte authentication tag. Version, algorithm, curve, ephemeral public key, salt, and nonce are authenticated as additional data. Modified ciphertext or metadata is rejected before plaintext is returned.

The JSON envelope fields are `version`, `algorithm`, `curve`, `ephemeralPublicKey`, `salt`, `nonce`, `tag`, and `ciphertext`. Binary fields use Base64. File packages add a safe filename, MIME type, and SHA-256 checksum around the envelope.

## ECDSA

ECDSA signs the original message with a separate EC signing key. It uses SHA-256 with P-256 or secp256k1, SHA-384 with P-384, and SHA-512 with P-521. `crypto.sign(hash, message, key)` hashes internally. The displayed digest is computed separately for education; it is not passed to the signing API, avoiding double hashing. A valid signature establishes integrity and possession of the signing key. Non-repudiation requires trustworthy key ownership and operational controls.

## Educational curves

For a real curve, the visualizer plots `y² = x³ + ax + b` where the right side is nonnegative. For a finite field it enumerates solutions of `y² ≡ x³ + ax + b (mod p)` for small prime `p` (5–97). The discriminant must be nonzero. Point addition uses modular inverses; the point at infinity is the group identity. Double-and-add computes scalar multiples. These small curves are insecure and are never used for encryption or signatures.

## ECC versus RSA

The benchmark pairs P-256 with RSA-3072 and P-384 with RSA-7680 as approximate 128-bit and 192-bit classical security comparisons. It uses SHA-256 for the first pair and SHA-384 for the second. It measures key generation, signing, verification, and serialized key and signature sizes with one warm-up plus bounded measured iterations. Relative speed depends on operation, OpenSSL version, hardware, and runtime conditions.
