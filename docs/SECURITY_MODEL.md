# Security model

The application is a **local educational demonstration**. The trust boundary is the browser to the localhost NestJS process. The server receives plaintext, files, and private keys for requested operations. Anyone controlling that server or the browser can see those values. Use only synthetic demonstration data.

Private keys are generated per request or held in page component memory. There is no database, permanent file store, Redux persistence, localStorage, or sessionStorage for secrets. Uploaded files are processed by Multer memory storage and returned as downloads. Process memory is not guaranteed to be fully erased by JavaScript garbage collection.

Controls include standardized curves, EC key type and curve checks, authenticated encryption, random salt and nonce per operation, HKDF key separation, strict Base64 parsing, bounded DTO and file sizes, local bind address, configured CORS origins, Helmet headers, global request throttling, bounded benchmark iterations and worker execution, and safe errors without stack traces. The toy finite-field implementation is restricted to small educational inputs.

The communication simulator's key exchange is unauthenticated. Eve's unrelated private key fails to decrypt, but a real active attacker could substitute public keys unless identities are verified. The simulator is server-side and is not end-to-end messaging. Exported private keys and downloaded decrypted files become the user's responsibility. There is no audit identity, account access control, or hardware backed key storage. Conventional ECC and RSA are not resistant to a sufficiently capable future quantum computer.
