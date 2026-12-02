# Architecture

EllipticSecure is a modular monolith with one React application and one NestJS application. Modules do not share mutable key stores. Each request receives its inputs and returns its own result.

```mermaid
flowchart LR
  U[Browser user] --> R[React Router pages]
  R --> A[Axios client]
  A --> N[NestJS REST API]
  N --> C[Module controllers]
  C --> S[Module services]
  S --> K[Node.js crypto]
  R --> P[Plotly visualization]
  R --> X[Redux non-sensitive activity]
```

The backend modules are `health`, `keys`, `key-exchange`, `encryption`, `signatures`, `files`, `visualization`, `benchmarking`, and `security-testing`. The file and security modules reuse encryption and signing services through Nest dependency injection. Benchmarking runs in a worker thread to avoid blocking regular requests.

```mermaid
sequenceDiagram
  participant B as Browser
  participant E as Encryption controller
  participant S as Encryption service
  participant C as Node crypto
  B->>E: POST plaintext + recipient public key
  E->>S: validate request
  S->>C: ephemeral key pair + ECDH
  S->>C: HKDF-SHA256 + AES-256-GCM
  C-->>S: ciphertext + tag
  S-->>B: versioned envelope
```

```mermaid
sequenceDiagram
  participant B as Browser
  participant E as Decryption controller
  participant S as Encryption service
  participant C as Node crypto
  B->>E: POST envelope + recipient private key
  E->>S: validate request
  S->>C: ECDH + HKDF + GCM tag check
  alt authenticated
    C-->>B: plaintext
  else modified or wrong key
    C-->>B: 400 authentication failure
  end
```
