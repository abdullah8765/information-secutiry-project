# Classroom demonstration

1. Start `npm run dev`; open the dashboard and confirm backend connection.
2. Generate a P-256 key pair. Point out PEM public and private keys, X/Y coordinates, and the explicit private-key reveal.
3. Run Alice and Bob ECDH. Show both sides agree, then explain why exchanged public keys still need authentication.
4. Generate a demo recipient and encrypt a message. Show the fresh ephemeral public key, salt, nonce, tag, and ciphertext. Decrypt with the matching private key.
5. In Communication, generate both participants, send in both directions, enable Eve, and attempt interception.
6. Generate separate signing keys. Sign a message, verify, edit the message, and verify again.
7. Encrypt a small sample file, upload the resulting `.esec` package, and restore the original.
8. Plot a real curve and a toy finite field. Select points, add, double, and multiply. Try a singular curve such as `a=0,b=0` to show validation.
9. Run the P-256/RSA-3072 benchmark and discuss actual measured results rather than presumed winners.
10. Run all nine security checks. Explain authenticated failure for wrong keys, tampering, and invalid signatures.

## Likely viva questions

**Does ECC directly encrypt the message here?** No. Ephemeral ECDH establishes secret material; HKDF derives an AES key; AES-GCM encrypts the bytes.

**Why use a new nonce?** AES-GCM requires nonce uniqueness for a given key. Each operation uses fresh key material and a random 96-bit nonce.

**Does ECDH authenticate Alice?** No. Public keys need identity verification or an authenticated protocol.

**What does the authentication tag do?** It detects altered ciphertext and authenticated metadata before plaintext is released.

**Why separate signing keys?** Separation reduces accidental key reuse across different purposes and clarifies each key's role.

**Are toy curve points secure?** No. They demonstrate group arithmetic only. Real operations use standardized curves through Node.js crypto.
