# EllipticSecure

EllipticSecure is a local, interactive Information Security course project. It demonstrates elliptic curve mathematics, real key generation, ECDH agreement, hybrid encryption, ECDSA signatures, encrypted files, runtime benchmarks, and controlled security checks.

## Objectives and technology

The project connects ECC concepts to executable workflows: derive matching ECDH secrets, protect and authenticate messages and files, verify signatures, explore finite-field point arithmetic, and observe security failures when inputs are altered. It is intended for teaching and local demonstration.

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Redux Toolkit, Framer Motion, Plotly.js |
| Backend | NestJS, TypeScript REST APIs, Node.js `crypto` |
| Tests | Jest, Vitest, Playwright |

The architecture is a **modular monolith**: one frontend and one backend, with separate NestJS modules for each feature and no database or key store.

```mermaid
flowchart LR
  Browser[React pages] --> Client[Central Axios client]
  Client --> API[NestJS REST API]
  API --> Modules[Feature controllers and services]
  Modules --> Crypto[Node.js crypto]
  Browser --> Plot[Plotly curve visualization]
```

## Requirements and setup

- Windows 10/11, Node.js 20 or newer, npm 10 or newer.
- Clone the repository and install dependencies from its root:

  ```powershell
  git clone https://github.com/amir0301538/EllipticSecure.git
  cd EllipticSecure
  npm.cmd install
  npm.cmd run dev
  ```
- Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env` if you need to change defaults.
- In Windows PowerShell, run `npm.cmd run dev` to start both applications once. Alternatively use `npm.cmd run dev:backend` and `npm.cmd run dev:frontend` in separate terminals.
- Open http://127.0.0.1:5173. The API runs at http://127.0.0.1:3000/api/v1 and Swagger at http://127.0.0.1:3000/api/docs.

The backend binds to `127.0.0.1`. The frontend uses `http://127.0.0.1:3000/api/v1` by default. The CORS allowlist permits localhost and 127.0.0.1 on ports 5173 and 5174; add any other trusted local origin with the comma-separated `FRONTEND_ORIGINS` setting. No database, container, cloud account, or paid API is required.

The example environment files contain only local, non-secret settings. The app runs without copying them. Keep real `.env` files and generated key files out of Git.

## Features

The React application provides landing, dashboard, keys, key exchange, message encryption, Alice and Bob communication, signatures, files, curve visualization, benchmarking, security testing, learning, about, and not found pages. NestJS contains separate modules for these operations. The dashboard shows only current browser session activity.

Real security operations use Node.js `crypto`: P-256, P-384, P-521, and secp256k1 EC key pairs; ECDH; HKDF-SHA256; AES-256-GCM; ECDSA with SHA-256. Finite field arithmetic on small primes is educational and never used for protection. P-256/RSA-3072 and P-384/RSA-7680 benchmarks measure actual local runtime behavior.

- **Keys and exchange:** Generate ECC public/private key pairs and compare Alice and Bob's ECDH derived secrets.
- **Messages and files:** Use ephemeral ECDH, HKDF-SHA256, and AES-256-GCM to encrypt and authenticate data. File downloads include a SHA-256 checksum.
- **Signatures:** Create ECDSA signatures and reject modified messages.
- **Mathematics and benchmarking:** Plot a small finite-field curve, add/double/multiply points, and measure ECC against RSA on the local machine.
- **Security lab:** Run nine real checks, individually or together, including wrong-key and tampering rejection.

## Commands

| Command | Purpose |
|---|---|
| `npm.cmd run dev` | Start backend and frontend on Windows |
| `npm.cmd run build` | Production builds |
| `npm.cmd run lint` | Backend and frontend TypeScript checks |
| `npm.cmd run test` | Jest and Vitest suites |
| `npm.cmd run test:e2e` | Playwright desktop and mobile browser workflows |

To install the Playwright browser if prompted: `npx playwright install chromium`.

## Layout

```text
frontend/src/pages/       React routes and workflows
frontend/src/layouts/     Shared application shell
frontend/src/components/  Reusable controls and feedback
frontend/src/services/    Central Axios client
frontend/src/store/       Non-sensitive session activity
backend/src/modules/      NestJS controllers, DTOs, services, tests
backend/src/common/       Shared crypto and rate limiting
e2e/                     Playwright browser workflows
docs/                    Architecture, API, security and demo guides
```

## API

All JSON success responses are `{ "data": ... }`. File endpoints return binary downloads. See [API documentation](docs/API_DOCUMENTATION.md) and the live Swagger page at `http://127.0.0.1:3000/api/docs` for request schemas and endpoints.

## Classroom demonstration

Start both servers, then follow [the demonstration guide](docs/DEMONSTRATION_GUIDE.md). Generate demo keys first, perform ECDH, encrypt and decrypt a message, sign and alter one, protect a sample file, plot a toy curve, run the benchmark, and execute the security lab.

## Security model and limitations

This is an educational local application. The backend receives plaintext and private keys during requested operations; you must trust it. Use demonstration data only. The communication simulator has no authenticated identity directory and is not production end-to-end messaging. The frontend keeps sensitive values in component memory, not Redux storage or browser persistence. Restarting or resetting discards them. The benchmark is local and reflects the current machine, not a universal algorithm ranking. See [security model](docs/SECURITY_MODEL.md).

## Troubleshooting

- **`EADDRINUSE` on port 3000:** Another backend is already running. `npm.cmd run dev` starts the backend and frontend together, so do not also run `npm.cmd run dev:backend` in a second terminal. Stop the earlier project dev command with Ctrl+C, then start one command again. Check `http://127.0.0.1:3000/api/v1/health` if you are unsure whether the backend is already available. Do not stop an unrelated process on the port.
- **The root command reports occupied ports:** A startup precheck now stops before launching either app and prints a PowerShell PID lookup for each occupied port. Stop the earlier EllipticSecure command with Ctrl+C, verify the listeners are gone, then run `npm.cmd run dev` once.
- **Port 5173 is occupied:** Vite now stops with an error instead of silently switching to 5174. Identify the listener with `Get-NetTCPConnection -State Listen -LocalPort 5173 | Select-Object LocalPort,OwningProcess`, then check its command line before stopping a confirmed duplicate EllipticSecure frontend. Do not stop an unrelated listener.
- **Backend offline:** Run `npm run dev:backend` and check port 3000.
- **CORS error:** Set `FRONTEND_ORIGINS` to the actual frontend origin and restart the backend.
- **Wrong key or modified envelope:** AES-GCM rejects authenticated decryption; generate a matching recipient key pair.
- **Curve error:** Choose one of the supported standardized curves for crypto operations, or a non-singular small prime-field curve for the math lab.
- **Playwright browser missing:** Run `npx playwright install chromium`.
- **Playwright and development servers:** Browser tests reuse servers that are already running. When Playwright starts its own servers, it stops them when the test run ends. If you started `npm.cmd run dev` yourself, stop that command with Ctrl+C when finished; Playwright will leave your existing servers running.
