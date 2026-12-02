# Testing report

Verification performed on Windows with Node.js 24.16.0 and npm 11.13.0 on 2026-12-02.

| Check | Executed result |
|---|---|
| `npm.cmd run build` | Backend and frontend production builds passed |
| `npm.cmd run test` | Backend: 9 suites, 21 tests passed; frontend: 4 files, 11 tests passed |
| `npm.cmd run test:e2e` | 10 desktop/mobile browser tests passed |
| `npm.cmd run lint` | Backend and frontend TypeScript checks passed |
| Development server cleanup | Playwright left ports 3000, 5173, and 5174 free |

Frontend component tests covered page rendering, links, theme switching, API output, health status and retry, loading and errors, SVG radii, duplicate GET prevention, and observed security results. Backend tests covered DTOs, CORS, cryptographic operations, files, curve mathematics, and the security lab. Browser tests covered all routes, key generation, ECDH, message encryption/decryption, signing and tamper verification, communication and ciphertext tampering, curve addition/doubling/multiplication, a runtime benchmark, all security checks, real sample file encryption/restoration, and mobile navigation. They ran in Chromium desktop and Pixel 7 mobile viewport profiles. Results are specific to this environment and run.

The frontend build emits nonfatal Rollup notices for comments in Zod and a chunk size warning for Plotly. No test or build failed in the final run.
