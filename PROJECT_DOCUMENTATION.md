# EllipticSecure — Complete Project Documentation

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technologies and Tools](#2-technologies-and-tools)
3. [Project Structure](#3-project-structure)
4. [Application Workflow](#4-application-workflow)
5. [Code Explanation](#5-code-explanation)
6. [Frontend Explanation](#6-frontend-explanation)
7. [Backend Explanation](#7-backend-explanation)
8. [Database Explanation](#8-database-explanation)
9. [Authentication and Security](#9-authentication-and-security)
10. [Installation and Setup](#10-installation-and-setup)
11. [How to Run the Project](#11-how-to-run-the-project)
12. [Important Features](#12-important-features)
13. [Dependencies](#13-dependencies)
14. [Potential Issues and Improvements](#14-potential-issues-and-improvements)
15. [Conclusion](#15-conclusion)

---

## 1. Project Overview

### 1.1 What this project is

EllipticSecure is a local, interactive Information Security teaching application. It turns important elliptic-curve cryptography concepts into workflows that a student can run and observe:

- Generate real elliptic-curve public and private keys.
- Use ECDH to derive matching shared secrets.
- Encrypt and authenticate messages and files.
- Create and verify ECDSA digital signatures.
- Plot elliptic curves and perform point arithmetic.
- Compare the runtime and serialized sizes of ECC and RSA.
- Run controlled tests that show what happens with wrong keys or modified data.

The project is a **modular monolith** with two applications:

- A React single-page application in **frontend/**.
- A NestJS REST API in **backend/**.

It has no database, cloud service, user account system, or permanent key store. It is designed to run on one computer for learning and demonstration.

### 1.2 Problem it solves

Cryptography is difficult to learn from formulas alone. A student may understand terms such as ECDH, HKDF, AES-GCM, or ECDSA without seeing how they connect in an application. EllipticSecure solves this learning problem by combining:

- Explanations of the mathematics.
- Real cryptographic operations from Node.js.
- Visible request results such as keys, salts, nonces, tags, ciphertext, and timings.
- Failure demonstrations for tampered data and incorrect keys.

It also separates two ideas that are often confused:

1. The small finite-field curve lab is for learning point arithmetic.
2. Real protection uses standardized curves and Node.js/OpenSSL, not the small educational curve.

### 1.3 Main purpose

The main purpose is education, not production security. The application is suitable for:

- A university Information Security project.
- Classroom demonstrations.
- Practising cryptographic workflows.
- Preparing for a project presentation or viva.
- Observing security properties through controlled experiments.

The source repeatedly warns that the backend receives submitted plaintext, files, and private keys. Real secrets should not be used.

### 1.4 High-level architecture

    Browser
      |
      | React pages, forms, local component state
      v
    Central Axios client
      |
      | HTTP requests to /api/v1
      v
    NestJS controllers
      |
      | validated DTOs and dependency injection
      v
    Feature services
      |
      +--> Node.js crypto / OpenSSL
      +--> in-memory file processing
      +--> educational curve arithmetic
      +--> worker-thread benchmark

Redux is used only for interface state and non-sensitive session summaries. It is not a key store.

---

## 2. Technologies and Tools

### 2.1 Languages and data formats

| Technology | Where it is used | Why it is used |
|---|---|---|
| TypeScript | Frontend, backend, tests, Playwright configuration | Adds static types to JavaScript and helps catch incorrect data shapes before runtime. |
| TSX | React pages and components | Allows HTML-like JSX interface markup inside typed TypeScript files. |
| JavaScript | Tailwind/PostCSS configuration and the port-check script | Used where the tools expect JavaScript configuration or a small Node.js utility. |
| CSS | **frontend/src/styles/index.css** | Defines the application shell, shared controls, themes, and responsive layouts. |
| HTML | **frontend/index.html** | Provides the root element into which React is mounted. |
| JSON | API requests, API responses, encryption envelopes, file packages, and npm configuration | A simple interoperable representation for structured data. |
| PEM | Public and private EC keys | Standard text serialization understood by Node.js cryptographic APIs. |
| Base64/Base64URL | Binary envelope fields, signatures, and displayed point coordinates | Allows binary data to travel safely in JSON or be shown as text. |

### 2.2 Frontend technologies

| Technology | Purpose in this project |
|---|---|
| React 18 | Builds the interactive single-page interface using components and hooks. |
| React DOM | Mounts React into the browser page. |
| React Router | Maps URLs such as **/keys** and **/encryption** to pages without a full browser reload. |
| Vite | Runs the frontend development server and creates the production bundle. |
| Tailwind CSS | Supplies utility classes used throughout TSX markup. |
| Custom CSS | Defines reusable visual classes such as **panel**, **btn**, **input**, the navigation shell, and light/dark theme rules. |
| Redux Toolkit | Stores theme, sidebar state, recent operation activity, security results, and the last benchmark result. |
| React Redux | Connects React components to the Redux store through typed hooks. |
| Axios | Sends HTTP and multipart requests to the NestJS API. |
| React Hook Form | Manages the key-generation form. |
| Zod and Hook Form resolvers | Validate the selected key curve on the client side. |
| Plotly.js and react-plotly.js | Draw real curves, finite-field points, selected points, results, and benchmark charts. |
| Framer Motion | Animates the landing-page curve markers and the ECDH exchange indicator. |
| Lucide React | Supplies interface icons. |

### 2.3 Backend technologies

| Technology | Purpose in this project |
|---|---|
| Node.js | Runs the API and provides the native cryptographic, buffer, network, and worker-thread APIs. |
| NestJS | Organizes the REST API into modules, controllers, services, DTOs, guards, pipes, and interceptors. |
| Node.js crypto | Performs real EC key generation, ECDH, HKDF, AES-GCM, ECDSA, RSA benchmarking, hashing, and random generation. |
| class-validator | Rejects request bodies that contain invalid curve names, sizes, types, or scenario identifiers. |
| class-transformer | Converts and validates nested point DTOs. |
| Helmet | Adds common HTTP security headers. |
| Multer | Reads uploaded files into memory for encryption or decryption. |
| Swagger / OpenAPI | Generates interactive API documentation at **/api/docs**. |
| RxJS | Lets the response interceptor map successful JSON results into the common **data** wrapper. |
| worker_threads | Runs the CPU-heavy ECC/RSA benchmark outside the main API event loop. |

### 2.4 Development and test tools

| Tool | Purpose |
|---|---|
| npm workspaces | Manages the frontend and backend from the root package. |
| Concurrently | Starts both development servers and stops both when one exits. |
| TypeScript compiler | Builds the backend and type-checks both applications. |
| Jest and ts-jest | Run backend service and API tests. |
| Vitest | Runs frontend component and API-client tests in a jsdom browser-like environment. |
| Testing Library | Tests the interface through visible text, roles, labels, and user actions. |
| Supertest | Sends in-process HTTP requests to the NestJS test application. |
| Playwright | Tests complete browser workflows in desktop Chrome and a Pixel 7 mobile profile. |
| **scripts/check-ports.mjs** | Prevents the development command from accidentally starting duplicate servers on ports 3000 or 5173. |

---

## 3. Project Structure

### 3.1 Directory tree

    project/
    ├── backend/
    │   ├── src/
    │   │   ├── common/
    │   │   ├── config/
    │   │   ├── modules/
    │   │   │   ├── benchmarking/
    │   │   │   ├── encryption/
    │   │   │   ├── files/
    │   │   │   ├── health/
    │   │   │   ├── key-exchange/
    │   │   │   ├── keys/
    │   │   │   ├── security-testing/
    │   │   │   ├── signatures/
    │   │   │   └── visualization/
    │   │   ├── app.module.ts
    │   │   └── main.ts
    │   ├── test/
    │   ├── .env.example
    │   ├── jest.config.cjs
    │   ├── nest-cli.json
    │   ├── package.json
    │   └── tsconfig.json
    ├── frontend/
    │   ├── src/
    │   │   ├── components/
    │   │   ├── layouts/
    │   │   ├── pages/
    │   │   ├── services/
    │   │   ├── store/
    │   │   ├── styles/
    │   │   ├── tests/
    │   │   ├── types/
    │   │   ├── App.tsx
    │   │   └── main.tsx
    │   ├── .env.example
    │   ├── index.html
    │   ├── package.json
    │   ├── postcss.config.js
    │   ├── tailwind.config.js
    │   ├── tsconfig.json
    │   └── vite.config.ts
    ├── e2e/
    ├── docs/
    ├── scripts/
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── playwright.config.ts
    ├── README.md
    └── PROJECT_DOCUMENTATION.md

### 3.2 Root files

| Path | Responsibility |
|---|---|
| **package.json** | Declares the frontend and backend workspaces and supplies root commands for setup, development, build, type-checking, unit tests, and browser tests. |
| **package-lock.json** | Locks the complete dependency tree so installations can be reproduced. It should normally be used with **npm ci** in a clean environment. |
| **playwright.config.ts** | Defines desktop and mobile Playwright projects and starts or reuses both development servers. |
| **README.md** | Short project introduction, setup guide, feature list, and troubleshooting notes. |
| **.gitignore** | Excludes dependencies, builds, secrets, keys, logs, test output, temporary files, and generated **.esec** packages. |
| **scripts/check-ports.mjs** | Attempts to bind requested ports on **127.0.0.1**. It prints a safe PID-inspection command and exits unsuccessfully if a port is occupied. |

### 3.3 Backend structure

#### Bootstrap and shared configuration

| Path | Responsibility |
|---|---|
| **backend/src/main.ts** | Creates the NestJS application, enables Helmet, CORS, validation, the API prefix, the response wrapper, Swagger, and the local listener. |
| **backend/src/app.module.ts** | Imports every feature module and registers **RateLimitGuard** as a global guard. |
| **backend/src/common/crypto.ts** | Central cryptographic helpers for curves, key generation/import, curve checking, ECDH, HKDF, strict Base64 parsing, and random nonces. |
| **backend/src/common/rate-limit.guard.ts** | In-memory limit of 120 requests per IP address per 60-second window. |
| **backend/src/config/cors.ts** | Builds the local CORS allowlist and allowed/exposed header configuration. |
| **backend/src/config/swagger-responses.ts** | Adds common success, validation, throttling, and server-error schemas to generated OpenAPI operations. |

#### Feature module pattern

Most backend feature folders contain:

- A **module.ts** file that registers controllers and providers.
- A **controller.ts** file that declares HTTP routes.
- A **service.ts** file that contains business or cryptographic logic.
- A **dto/** folder that defines and validates request bodies.
- A **service.spec.ts** file that tests core behavior.

The module responsibilities are:

| Folder | Responsibility and connections |
|---|---|
| **modules/health/** | Returns server status and current ISO time. |
| **modules/keys/** | Lists supported curves, generates key pairs, exposes coordinates, and validates PEM keys. Uses **common/crypto.ts**. |
| **modules/key-exchange/** | Performs direct ECDH derivation or creates Alice/Bob pairs for a simulation. Uses **common/crypto.ts**. |
| **modules/encryption/** | Implements the hybrid ECDH → HKDF → AES-GCM envelope. Exports **EncryptionService** for other modules. |
| **modules/signatures/** | Generates signing keys and implements ECDSA signing/verification. Exports **SignaturesService**. |
| **modules/files/** | Uses **EncryptionService** to encrypt uploaded bytes into a JSON **.esec** package and restore them. |
| **modules/visualization/** | Enumerates small-curve points and performs addition, doubling, scalar multiplication, and real-curve sampling. |
| **modules/benchmarking/** | Measures ECC and RSA in a worker thread with bounded inputs and one warm-up iteration. |
| **modules/security-testing/** | Reuses **EncryptionService** and **SignaturesService** to run nine real security checks. |

#### Backend configuration and tests

| Path | Responsibility |
|---|---|
| **backend/.env.example** | Documents local host, port, CORS origins, and maximum file size. |
| **backend/package.json** | Backend commands and NestJS/runtime/test dependencies. |
| **backend/tsconfig.json** | Strict ES2022 TypeScript build to **backend/dist** using CommonJS. |
| **backend/nest-cli.json** | Tells Nest CLI that the source root is **src**. |
| **backend/jest.config.cjs** | Configures Jest and ts-jest for TypeScript ES-module-style tests. |
| **backend/test/api.spec.ts** | Tests health, DTO validation, an encryption round trip, and CORS behavior through HTTP. |
| **backend/src/modules/**/*.service.spec.ts** | Unit tests for keys, ECDH, encryption, files, signatures, curve mathematics, benchmark bounds, and the security lab. |

### 3.4 Frontend structure

| Path | Responsibility |
|---|---|
| **frontend/index.html** | Browser entry document, page title, theme color, Google Font links, and React root element. |
| **frontend/src/main.tsx** | Mounts React inside StrictMode and provides Redux and BrowserRouter contexts. |
| **frontend/src/App.tsx** | Declares all routes, loads the two large Plotly pages lazily, adds the shared layout, and renders global toast feedback. |
| **frontend/src/layouts/MainLayout.tsx** | Desktop sidebar, top bar, breadcrumbs, theme button, footer, and mobile navigation. |
| **frontend/src/components/ui/Kit.tsx** | Reusable Panel, Button, Field, Code, Notice, Meta, SectionHead, and SaveButton components. |
| **frontend/src/components/feedback/Toast.tsx** | Displays the most recent Redux activity for 3.5 seconds. |
| **frontend/src/services/api.ts** | Central Axios setup, response unwrapping, duplicate GET sharing, error formatting, multipart upload, and browser download helpers. |
| **frontend/src/store/store.ts** | Redux slice for theme, sidebar, up to 20 activity entries, security results, and benchmark state. |
| **frontend/src/store/hooks.ts** | Typed Redux dispatch and selector hooks. |
| **frontend/src/types/crypto.ts** | Shared frontend types for key pairs, encryption envelopes, and security results. |
| **frontend/src/styles/index.css** | Tailwind directives plus the custom design system, responsive layout, and light-theme overrides. |
| **frontend/src/pages/** | One folder per route and user workflow. |
| **frontend/src/tests/** | Vitest and Testing Library coverage for routes, state, API behavior, errors, and selected cryptographic pages. |

### 3.5 Documentation and browser tests

| Path | Responsibility |
|---|---|
| **docs/API_DOCUMENTATION.md** | Compact endpoint reference. |
| **docs/ARCHITECTURE.md** | Existing architecture and encryption sequence diagrams. |
| **docs/CRYPTOGRAPHY_EXPLANATION.md** | Explanation of standardized curves, hybrid encryption, ECDSA, toy curves, and benchmarking. |
| **docs/DEMONSTRATION_GUIDE.md** | Suggested classroom demonstration sequence and viva questions. |
| **docs/SECURITY_MODEL.md** | Trust boundary, implemented controls, and limitations. |
| **docs/TESTING_REPORT.md** | Records a successful Windows test/build run dated 2026-12-02. |
| **e2e/workflows.spec.ts** | Browser workflows for crypto features, mobile navigation, curve math, and benchmarking. |
| **e2e/file-roundtrip.spec.ts** | Encrypts, downloads, uploads, decrypts, and byte-compares a sample file. |
| **e2e/integration-regressions.spec.ts** | Opens every route, checks live API data, and watches for browser/request errors. |

---

## 4. Application Workflow

### 4.1 Startup flow

1. The root **predev** script calls **scripts/check-ports.mjs** for ports 3000 and 5173.
2. **concurrently** starts the backend and frontend workspace commands.
3. NestJS runs **bootstrap()** in **backend/src/main.ts**.
4. Vite serves the React application at **http://127.0.0.1:5173**.
5. React mounts **App** with Redux and BrowserRouter.
6. A user opens a route and enters or generates data.
7. **frontend/src/services/api.ts** sends the request to **http://127.0.0.1:3000/api/v1** by default.
8. The global rate-limit guard checks the request count.
9. The validation pipe validates and sanitizes the request DTO.
10. A controller passes valid data to its service.
11. The service performs the operation and returns a result.
12. **ResponseInterceptor** wraps normal JSON results as:

        {
          "data": {
            "...": "operation-specific result"
          }
        }

13. The Axios helpers return only the inner **data** value to the React page.
14. The page updates component state and may record a non-sensitive activity in Redux.
15. **Toast** and **Dashboard** reflect recorded activity.

Binary file endpoints are the exception. They send the bytes directly with download headers instead of the JSON wrapper.

### 4.2 Message-encryption data flow

The central protection workflow is implemented by **EncryptionService.encryptBytes()**:

1. Import and validate the recipient's EC public key.
2. Detect its supported curve.
3. Generate a fresh ephemeral EC key pair on the same curve.
4. Run ECDH with the ephemeral private key and recipient public key.
5. Generate a fresh 16-byte salt and 12-byte AES-GCM nonce.
6. Use HKDF-SHA256 to turn the ECDH secret into a 32-byte AES key.
7. Build the envelope metadata.
8. Serialize version, algorithm, curve, ephemeral public key, salt, and nonce as authenticated additional data.
9. Encrypt the bytes with AES-256-GCM.
10. Add the Base64 ciphertext and 16-byte authentication tag.
11. Fill the derived AES key buffer with zeroes.
12. Return the envelope.

The envelope has this shape:

    {
      "version": 1,
      "algorithm": "ECDH-HKDF-SHA256-AES-256-GCM",
      "curve": "P-256",
      "ephemeralPublicKey": "-----BEGIN PUBLIC KEY----- ...",
      "salt": "Base64 text",
      "nonce": "Base64 text",
      "tag": "Base64 text",
      "ciphertext": "Base64 text"
    }

**EncryptionService.decryptBytes()** reverses the process:

1. Validate the envelope version, algorithm, fields, and curve.
2. Import the recipient private key and ephemeral public key.
3. Require both keys to match the envelope curve.
4. Strictly decode salt, nonce, tag, and ciphertext.
5. Recreate the ECDH secret and HKDF-derived AES key.
6. Recreate the same authenticated metadata.
7. Set the authentication tag and call AES-GCM finalization.
8. Return plaintext only if authentication succeeds.
9. Return HTTP 400 for a wrong key or modified data.

### 4.3 File-encryption data flow

1. The browser creates multipart form data containing **file** and **publicKey**.
2. Multer reads the upload into memory.
3. **FilesService.encrypt()**:
   - Sanitizes the original filename.
   - Allows only txt, pdf, png, jpg, jpeg, docx, and zip extensions.
   - Enforces the configured size.
   - Computes the plaintext SHA-256 checksum.
   - Calls **EncryptionService.encryptBytes()**.
   - Creates a JSON package containing version, name, MIME type, checksum, and envelope.
4. The server returns package bytes with an **.esec** filename and **X-File-SHA256** header.
5. The browser creates an object URL and downloads the file.
6. Decryption uploads the **.esec** file and private key.
7. **FilesService.decrypt()** parses and validates the package, decrypts the envelope, recalculates SHA-256, and compares it with the stored checksum.
8. The original bytes are returned as a download.

No uploaded or restored file is written to server disk by the application.

### 4.4 ECDH flow

**KeyExchangeService.simulate()** creates independent Alice and Bob key pairs. It calculates:

    Alice secret = ECDH(Alice private key, Bob public key)
    Bob secret   = ECDH(Bob private key, Alice public key)

It compares the secrets with **timingSafeEqual()**, then applies HKDF with the same random salt on both sides and compares those derived keys. The frontend reveals the raw shared secret only when the user selects the demonstration checkbox.

### 4.5 Signature flow

1. **SignaturesService.generateKeys()** creates a separate EC key pair.
2. **sign()** imports the private key and selects SHA-256, SHA-384, or SHA-512 based on the curve.
3. It computes a digest for display.
4. Node's **sign()** signs the original message bytes and performs hashing internally.
5. The Base64 signature is returned.
6. **verify()** imports the public key, selects the matching hash, strictly decodes the signature, and returns a boolean.

The separately displayed digest is not passed into the signing function, so the message is not double-hashed.

### 4.6 Visualization flow

The frontend requests both a real-number curve and a small finite-field curve:

- **real()** samples x from -10 to 10, calculates the nonnegative right side, and returns positive and negative square-root branches.
- **points()** tries every x and y in the small field and keeps points satisfying the curve equation.
- **add()** handles infinity, inverse points, ordinary addition, and point doubling with a modular inverse.
- **multiply()** uses double-and-add instead of adding the point k times.

Plotly renders these values. Clicking or selecting finite-field points sets P and Q, then the backend returns the result and human-readable calculation steps.

### 4.7 Benchmark flow

1. The frontend permits P-256 versus RSA-3072 or P-384 versus RSA-7680.
2. The DTO restricts iterations to 1–5.
3. **BenchmarkingService.compare()** permits only one benchmark at a time.
4. A Node worker executes one warm-up plus the requested measured iterations.
5. It measures key generation, signing, and verification with **performance.now()**.
6. It records mean, median, minimum, and maximum times plus serialized key and signature sizes.
7. The main thread terminates an overly long worker and returns the worker result to the page.

### 4.8 State movement

Sensitive values remain in page component state:

- PEM private keys.
- Plaintext.
- Decrypted text.
- Encryption envelopes.
- Uploaded File objects.

Redux stores only:

- **theme**
- **sidebar**
- Up to 20 activity records.
- Security test identifiers and pass/fail values.
- The last benchmark result.

There is no Redux persistence, localStorage, sessionStorage, cookie, or database integration in the source.

---

## 5. Code Explanation

### 5.1 Backend bootstrap: backend/src/main.ts

**bootstrap()** is the API entry point.

- **NestFactory.create(AppModule)** creates the dependency-injection container.
- **helmet()** adds response security headers.
- **setGlobalPrefix('api/v1')** places every controller route under **/api/v1**.
- **enableCors(localCorsOptions(...))** allows configured local frontend origins.
- **ValidationPipe** uses:
  - **whitelist: true** to remove properties that do not exist on a DTO.
  - **forbidNonWhitelisted: true** to reject unexpected properties instead of silently accepting them.
  - **transform: true** to transform DTO values and nested types when configured.
- **ResponseInterceptor** maps JSON success results to **{ data: result }**.
- Swagger is generated and mounted at **/api/docs**.
- The server defaults to **127.0.0.1:3000**.

### 5.2 Application module: backend/src/app.module.ts

**AppModule** imports **ConfigModule.forRoot({ isGlobal: true })** and all feature modules. It registers:

    { provide: APP_GUARD, useClass: RateLimitGuard }

This makes **RateLimitGuard** apply globally without repeating a decorator on each controller.

### 5.3 Shared crypto helpers: backend/src/common/crypto.ts

Important exports:

| Function or value | What it does |
|---|---|
| **CURVES** | Maps user-facing curve names to OpenSSL names. |
| **namedCurve(curve)** | Rejects unsupported names and returns the OpenSSL name. |
| **makePair(curve)** | Creates an EC pair and exports public SPKI PEM plus private PKCS#8 PEM. |
| **importPublic(pem)** | Limits PEM length, imports it, requires EC type, and requires an allowed curve. |
| **importPrivate(pem)** | Performs the equivalent private-key checks. |
| **keyCurve(key)** | Converts the OpenSSL curve name back to the application's curve name. |
| **derive(privateKey, publicKey)** | Requires equal curves and performs ECDH. |
| **aesKey(secret, salt)** | Runs HKDF-SHA256 with the context string **EllipticSecure/v1/AES-256-GCM** and returns 32 bytes. |
| **strictBase64(value, bytes?)** | Rejects malformed Base64 and optionally enforces an exact decoded length. |
| **nonce()** | Returns 12 random bytes. This helper is exported but current encryption code directly calls **randomBytes(12)** instead. |

### 5.4 Encryption service: backend/src/modules/encryption/encryption.service.ts

The **Envelope** interface fixes version 1 and the algorithm name. The private **aad()** function serializes security-relevant header fields. Because the same bytes are passed to GCM during encryption and decryption, changing these fields breaks authentication even when ciphertext is unchanged.

**encrypt()** and **decrypt()** are string-oriented wrappers around **encryptBytes()** and **decryptBytes()**. They add timing and byte counts for the UI.

### 5.5 Key service: backend/src/modules/keys/keys.service.ts

- **curves()** returns the user-facing curve, OpenSSL name, and nominal key bits.
- **generate()** measures generation time, calls **makePair()**, exports the public key as JWK, and returns its Base64URL x/y coordinates.
- **validate()** validates either a public or private PEM and reports its curve.

### 5.6 File service: backend/src/modules/files/files.service.ts

The private **name()** method:

- Replaces unsafe filename characters with underscores.
- Removes leading dots.
- Limits names to 120 characters.
- Falls back to **file**.

**encrypt()** creates the package, and **decrypt()** authenticates it and verifies its checksum. The checksum is an additional round-trip integrity check; AES-GCM already authenticates the encrypted envelope.

### 5.7 Visualization service: backend/src/modules/visualization/visualization.service.ts

- **check()** requires safe integers, a prime p between 5 and 97, and a nonzero discriminant.
- **prime()** uses trial division.
- **inverse()** searches for a modular multiplicative inverse. This simple method is acceptable only because p is at most 97.
- **valid()** checks that a point satisfies the curve.
- **add()** implements elliptic-curve group addition.
- **multiply()** uses binary double-and-add and supports k from 0 to 10,000.
- **real()** samples a real curve for display.

This service is intentionally educational and must not be used as a cryptographic implementation.

### 5.8 Security testing service

**backend/src/modules/security-testing/security-testing.service.ts** defines nine scenarios:

1. **correct-key** — matching private key decrypts.
2. **wrong-key** — unrelated private key is rejected.
3. **ciphertext-tamper** — changed ciphertext fails authentication.
4. **tag-tamper** — changed tag fails authentication.
5. **message-tamper** — edited signed message does not verify.
6. **wrong-verify-key** — unrelated public key does not verify.
7. **invalid-public-key** — malformed PEM is rejected.
8. **randomness** — encrypting the same message twice gives different envelopes.
9. **shared-secret** — both ECDH directions produce the same secret.

**run(id)** generates fresh data, performs the selected real operation, and returns expected, actual, concept, pass/fail, and duration. **runAll()** calls **run()** for every listed scenario.

### 5.9 Central frontend API client

**frontend/src/services/api.ts** avoids repeating Axios handling:

- **api** has the configured base URL and a 30-second default timeout.
- **get(path)** unwraps **response.data.data**.
- A **pendingGets** map shares simultaneous GET requests. This prevents React StrictMode's development remount from sending duplicate read-only requests.
- **post(path, body)** sends JSON and unwraps the result.
- **errorMessage(error)** turns timeouts, offline errors, validation arrays, and server messages into readable text.
- **upload()** sends multipart data, reads filename/checksum headers, and attempts to decode JSON errors returned as Blob objects.
- **download()** creates a temporary object URL and clicks a generated download link.

### 5.10 Redux store

**frontend/src/store/store.ts** creates one **ui** slice:

- **toggleTheme()**
- **toggleSidebar()**
- **record()** adds an ISO timestamp and keeps only the newest 20 activities.
- **setSecurity()**
- **setBenchmark()**

The Dashboard derives counts and timings from the labels in **activity**. This is convenient for a demonstration but means activity labels are also part of the dashboard's implicit data model.

### 5.11 Reusable UI kit

**frontend/src/components/ui/Kit.tsx** keeps pages consistent:

- **Panel** creates a card and optional right-side header content.
- **Button** supports primary, secondary, and danger styles.
- **Field** renders a labeled input or textarea.
- **Code** displays text, optionally hides secrets, supports reveal/hide, and copies to the clipboard.
- **Notice** renders information, warning, success, or error messages.
- **Meta** renders small metric cards.
- **SectionHead** renders a page heading and description.
- **SaveButton** downloads text such as PEM, an envelope, or a signature package.

---

## 6. Frontend Explanation

### 6.1 Routing and layout

**frontend/src/App.tsx** defines:

| Route | Page |
|---|---|
| **/** | Home |
| **/dashboard** | Dashboard |
| **/keys** | Key generation |
| **/key-exchange** | ECDH simulation |
| **/encryption** | Message encryption |
| **/communication** | Alice/Bob simulator |
| **/signatures** | ECDSA signatures |
| **/files** | File protection |
| **/visualization** | Curve lab |
| **/benchmark** | ECC/RSA benchmark |
| **/security-testing** | Security lab |
| **/learn** | Learning center |
| **/about** | Project and trust model |
| Any other path | 404 page |

The Home page has its own full landing layout. Every other route is wrapped in **MainLayout**. Curve Visualization and Benchmarking are lazy-loaded because Plotly is large. **Suspense** displays skeleton blocks while these pages load.

**MainLayout** includes:

- A collapsible desktop sidebar.
- Active route highlighting with **NavLink**.
- A current-page breadcrumb.
- A dark/light theme toggle.
- A fixed bottom navigation on small screens.
- A mobile “More modules” menu.
- A shared footer.

### 6.2 Page-by-page behavior

#### Home — frontend/src/pages/Home/Home.tsx

Introduces ECC, links to key features, displays an animated SVG curve, explains the four-step hybrid flow, and links to learning, benchmarking, visualization, and security testing.

It makes no API request.

#### Dashboard — frontend/src/pages/Dashboard/Dashboard.tsx

On mount it calls:

- **GET /health**
- **GET /keys/curves**

It shows backend connectivity, supported curves, success/failure counts, security-test progress, latest encryption/decryption timings, operation bars, and recent Redux activity. “Retry connection” repeats both GET requests.

#### Key Generation — frontend/src/pages/KeyGeneration/KeyGeneration.tsx

Uses React Hook Form and Zod to select one of four curves. It calls:

- **POST /keys/generate**

The page displays PEM keys, public point coordinates, key size, duration, explicit private-key reveal, copy controls, and PEM downloads. Successful and failed attempts are recorded in Redux.

#### Key Exchange — frontend/src/pages/KeyExchange/KeyExchange.tsx

Calls:

- **POST /key-exchange/simulate**

The current UI always requests P-256. It displays Alice and Bob public keys and whether both ECDH secrets and both HKDF keys match. The raw shared secret can be requested for demonstration.

#### Message Encryption — frontend/src/pages/MessageEncryption/MessageEncryption.tsx

Calls:

- **POST /keys/generate** for a demo recipient.
- **POST /encryption/encrypt**
- **POST /encryption/decrypt**

It accepts manually pasted keys too. It displays the full JSON envelope, timing/size metrics, downloads the envelope, and recovers plaintext with the matching private key.

#### Secure Communication — frontend/src/pages/SecureCommunication/SecureCommunication.tsx

Calls:

- **POST /keys/generate** twice for Alice and Bob.
- **POST /encryption/encrypt**
- **POST /encryption/decrypt**

The user chooses a sender, sends to the other participant, decrypts as the receiver, modifies ciphertext, or enables Eve. Eve receives an unrelated private key so her decryption fails. A local event timeline explains each step.

This page clearly states that it is a server-side simulation, not production end-to-end messaging.

#### Digital Signatures — frontend/src/pages/DigitalSignatures/DigitalSignatures.tsx

Calls:

- **POST /signatures/generate-keys**
- **POST /signatures/sign**
- **POST /signatures/verify**

The UI uses P-256 signing keys, displays the SHA-256 digest and Base64 signature, creates a downloadable JSON package, and lets the user edit the verification message to demonstrate failure.

#### File Encryption — frontend/src/pages/FileEncryption/FileEncryption.tsx

Calls:

- **POST /keys/generate**
- **POST /files/encrypt** using multipart form data.
- **POST /files/decrypt** using multipart form data.

It supports drag-and-drop for encryption, file pickers, **.esec** downloads, restored-file downloads, and displayed SHA-256 checksums.

#### Curve Visualization — frontend/src/pages/CurveVisualization/CurveVisualization.tsx

Calls:

- **POST /visualization/curve-points**
- **POST /visualization/real-curve**
- **POST /visualization/point-addition**
- **POST /visualization/point-doubling**
- **POST /visualization/scalar-multiplication**

It uses Plotly for both charts. A **selectedRef** mirrors the first selected point so Plotly click callbacks can immediately distinguish P from Q even while React state updates asynchronously.

#### Benchmarking — frontend/src/pages/Benchmarking/Benchmarking.tsx

Calls:

- **POST /benchmarking/compare**

It displays grouped timing bars and a table of key bits, serialized byte lengths, and mean timings. The result is also placed in Redux, although no other current page reads the stored benchmark object.

#### Security Testing — frontend/src/pages/SecurityTesting/SecurityTesting.tsx

Calls:

- **GET /security-testing/scenarios**
- **POST /security-testing/run**
- **POST /security-testing/run-all**

It can execute one scenario or all nine, display observed results, retry scenario loading, and store pass/fail summaries in Redux for the Dashboard.

#### Learn — frontend/src/pages/Learn/Learn.tsx

Contains 15 expandable topics, a three-question client-side quiz, and a glossary. It does not call the backend.

#### About and Not Found

**About** explains the trust boundary and limitations. **NotFound** provides a 404 message and a link back to the Dashboard.

### 6.3 Styling and responsiveness

Tailwind utility classes handle most page-specific layout. **index.css** defines the shared visual system and breakpoints:

- At 900 px or below, the sidebar collapses.
- At 600 px or below, the sidebar disappears and mobile bottom navigation appears.
- The light theme is selected through the **data-theme** attribute.

The app loads Inter and JetBrains Mono from Google Fonts. If the network is unavailable, configured generic font fallbacks still work.

---

## 7. Backend Explanation

### 7.1 Request handling layers

Every normal request passes through these layers:

1. Node/Nest HTTP server.
2. Helmet middleware.
3. CORS policy.
4. Global **RateLimitGuard**.
5. Global **ValidationPipe**.
6. Feature controller.
7. Injected service.
8. Global **ResponseInterceptor** for JSON responses.

Controllers contain very little business logic. They receive DTOs and call services. File controllers additionally set download headers and send raw bytes.

### 7.2 Complete API reference

Base URL: **http://127.0.0.1:3000/api/v1**

| Method | Endpoint | Input | Main result |
|---|---|---|---|
| GET | **/health** | None | Status and current server time. |
| GET | **/keys/curves** | None | Supported standardized curves. |
| POST | **/keys/generate** | **{ curve }** | PEM pair, coordinates, bits, and duration. |
| POST | **/keys/validate** | **{ pem, type }** | Validity, curve, and key type. |
| POST | **/key-exchange/derive** | **{ privateKey, publicKey, reveal? }** | Salt, duration, and optional secret/key previews. |
| POST | **/key-exchange/simulate** | **{ curve, reveal? }** | Alice/Bob pairs, equality results, salt, optional secret. |
| POST | **/encryption/encrypt** | **{ plaintext, publicKey }** | Envelope, timing, input bytes, output bytes. |
| POST | **/encryption/decrypt** | **{ envelope, privateKey }** | Plaintext, timing, and output bytes. |
| POST | **/signatures/generate-keys** | **{ curve }** | Separate signing pair. |
| POST | **/signatures/sign** | **{ message, privateKey }** | Digest algorithm, digest, signature, duration. |
| POST | **/signatures/verify** | **{ message, signature, publicKey }** | Valid boolean and duration. |
| POST | **/files/encrypt** | Multipart **file**, **publicKey** | Binary **.esec** download. |
| POST | **/files/decrypt** | Multipart **file**, **privateKey** | Restored binary download. |
| POST | **/visualization/curve-points** | **{ a, b, p }** | All finite-field points, count, equation. |
| POST | **/visualization/real-curve** | **{ a, b }** | Positive/negative sampled points and equation. |
| POST | **/visualization/point-addition** | **{ a, b, p, P, Q }** | Result point and calculation steps. |
| POST | **/visualization/point-doubling** | **{ a, b, p, P }** | Doubled point and steps. |
| POST | **/visualization/scalar-multiplication** | **{ a, b, p, P, k }** | Scalar result and double-and-add steps. |
| POST | **/benchmarking/compare** | **{ curve?, iterations? }** | ECC/RSA rows with size and timing statistics. |
| GET | **/security-testing/scenarios** | None | Nine scenario descriptions. |
| POST | **/security-testing/run** | **{ id }** | One observed result. |
| POST | **/security-testing/run-all** | Empty object | All nine observed results. |

Normal POST success status is NestJS's default 201. GET success is 200. Invalid data generally returns 400, concurrent or timed-out benchmark work returns 503, and the rate limit returns 429.

### 7.3 DTO validation limits

Important source-enforced limits include:

- PEM fields: at most 10,000 characters.
- Message/plaintext fields: at most 100,000 characters.
- Standard crypto curves: P-256, P-384, P-521, or secp256k1.
- Benchmark curves: P-256 or P-384.
- Benchmark iterations: 1–5.
- Educational prime: 5–97 and must actually be prime.
- Scalar: 0–10,000.
- File plaintext default: 10 MiB.
- Scenario identifier: exactly one of the nine known values.

### 7.4 Dependency injection between modules

- **EncryptionModule** exports **EncryptionService**.
- **FilesModule** imports **EncryptionModule**.
- **SignaturesModule** exports **SignaturesService**.
- **SecurityTestingModule** imports both **EncryptionModule** and **SignaturesModule**.

This avoids copying cryptographic logic and ensures that file encryption and security tests exercise the same implementation as message encryption and signatures.

### 7.5 Error behavior

Expected input and authentication failures use **BadRequestException**, which hides internal stack traces from the client and supplies a readable message. The frontend converts the message into a Notice.

The security laboratory intentionally catches expected cryptographic failures and turns them into passing observations. For example, rejection of a wrong key is a successful test result.

---

## 8. Database Explanation

### 8.1 Database used

**No database is used.**

The source contains no Prisma, TypeORM, Sequelize, Mongoose, SQL driver, Redis client, or database configuration. There are no tables, collections, schemas, migrations, repositories, or persistent models.

### 8.2 Where data is stored

| Data | Storage location | Lifetime |
|---|---|---|
| Form values and private keys | React component memory | Until reset, route unmount, refresh, or tab close. |
| Recent activity and UI settings | In-memory Redux store | Until page refresh or tab close. |
| Uploaded files | Multer memory buffer | During the request. |
| Derived keys and plaintext | Node.js process memory | During the operation; garbage-collection timing is not guaranteed. |
| Encrypted/restored downloads | User-selected browser download location | Controlled by the user's browser and filesystem. |
| Rate-limit counters | Backend Map in process memory | Until expiry or server restart. |

### 8.3 CRUD behavior

Traditional create/read/update/delete database behavior does not exist. Each API request is independent:

- Keys are generated and returned immediately.
- Envelopes are created from supplied data and returned.
- Decryption requires the client to send the envelope and key back.
- The server does not retain users, keys, messages, files, results, or histories.

Adding accounts, saved projects, audit history, or a key directory would require a new persistence layer and a new security design.

---

## 9. Authentication and Security

### 9.1 User authentication and authorization

There is **no application login, session, token, role, or permission system**. No JWT, OAuth, cookie session, API key, or account database is implemented.

This is consistent with the local educational purpose, but it means the API must not be exposed as a public service. Any process that can reach the bound API can call its endpoints.

### 9.2 Cryptographic authentication versus user authentication

The project does implement cryptographic authenticity:

- AES-GCM verifies ciphertext and authenticated metadata.
- ECDSA verifies that a message matches a signature and public key.
- File SHA-256 verifies the restored bytes against the packaged checksum.

These do not prove a real-world identity by themselves. ECDH public keys and signature public keys are not connected to certificates, trusted accounts, or an identity directory.

### 9.3 Implemented security controls

- Backend binds to **127.0.0.1** by default.
- CORS allows only specified local origins by default.
- CORS credentials are disabled.
- Helmet adds security headers.
- Global DTO validation rejects unexpected fields.
- PEM imports require EC keys on an allowed curve.
- ECDH requires matching curves.
- Encryption uses a fresh ephemeral key, 16-byte salt, and 12-byte nonce.
- HKDF includes a fixed application context for key separation.
- AES-256-GCM authenticates both ciphertext and envelope metadata.
- Base64 is strictly parsed and important fields have exact lengths.
- The derived AES key buffer is zero-filled after use.
- Private keys are not intentionally persisted.
- Uploads use memory storage and enforce size limits.
- Filenames are sanitized.
- Allowed plaintext file extensions are restricted.
- Requests are limited to 120 per IP per minute.
- Benchmark work is bounded, single-flight, moved to a worker, and time-limited.
- Toy curve input sizes are tightly bounded.
- **.env**, PEM/key files, and **.esec** packages are ignored by Git.

### 9.4 Trust boundary and limitations

The browser must trust the local backend because the backend receives:

- Plaintext messages.
- Files before encryption and after decryption.
- Private keys for ECDH, decryption, and signing.

JavaScript cannot guarantee complete erasure of every copy from process memory. Exported private keys and restored files become the user's responsibility. The communication simulator is not end-to-end encryption and does not prevent public-key substitution by an active attacker.

Conventional ECC and RSA are also not designed to resist a sufficiently capable future quantum computer.

---

## 10. Installation and Setup

### 10.1 Requirements

The repository documentation specifies:

- Windows 10/11.
- Node.js 20 or newer.
- npm 10 or newer.

The code itself is cross-platform JavaScript/TypeScript, but the documented commands and troubleshooting are Windows-oriented.

### 10.2 Install dependencies

From the project root:

    cd "D:\uni\7th smes\IS\project"
    npm.cmd ci

**npm ci** uses the committed lockfile and is the most reproducible clean installation. The repository also provides:

    npm.cmd run setup

That command runs **npm install**.

### 10.3 Environment files

The application works with source defaults, so copying the examples is optional. To create editable local configuration:

    Copy-Item backend\.env.example backend\.env
    Copy-Item frontend\.env.example frontend\.env

Do not commit the generated **.env** files.

#### Backend variables

| Variable | Default/example meaning |
|---|---|
| **PORT** | Backend HTTP port; defaults to 3000. |
| **HOST** | Bind address; defaults to 127.0.0.1. |
| **FRONTEND_ORIGINS** | Comma-separated additional allowed browser origins. Built-in local 5173/5174 origins remain included. |
| **MAX_FILE_BYTES** | Maximum plaintext file size; default is 10,485,760 bytes (10 MiB). |

#### Frontend variable

| Variable | Meaning |
|---|---|
| **VITE_API_BASE_URL** | API prefix compiled into the frontend; defaults to **http://127.0.0.1:3000/api/v1**. |

None of the example values is an application secret. If future secrets are added, they must not use the **VITE_** prefix because Vite exposes those variables to browser code.

### 10.4 Playwright browser

If Chromium is not installed for Playwright:

    npx.cmd playwright install chromium

---

## 11. How to Run the Project

### 11.1 Development mode

Start frontend and backend together:

    npm.cmd run dev

Open:

- Application: **http://127.0.0.1:5173**
- API: **http://127.0.0.1:3000/api/v1**
- Swagger: **http://127.0.0.1:3000/api/docs**
- Health check: **http://127.0.0.1:3000/api/v1/health**

To run separately:

    npm.cmd run dev:backend

and in a second terminal:

    npm.cmd run dev:frontend

Do not start the combined and separate commands at the same time. The port precheck intentionally refuses to start when a required listener already exists.

### 11.2 Build

Build both applications:

    npm.cmd run build

This runs:

1. Nest compilation into **backend/dist**.
2. Frontend TypeScript checking and Vite bundling into **frontend/dist**.

### 11.3 Run built output locally

After building, start the compiled backend:

    npm.cmd run start -w backend

The repository has no dedicated production frontend server. For a local preview of the built frontend, use Vite's installed preview server in another terminal:

    npm.cmd exec -w frontend -- vite preview --host 127.0.0.1 --port 5173

Vite preview is for checking a build, not a hardened internet-facing deployment. A real deployment would need a static web server, TLS, an explicit API URL, and a reviewed authentication/trust model.

### 11.4 Quality and test commands

    npm.cmd run lint
    npm.cmd run test
    npm.cmd run test:e2e

In this project, **lint** means TypeScript checking with **tsc --noEmit**; ESLint is not configured.

The source's **docs/TESTING_REPORT.md** records that build, type checks, backend tests, frontend tests, and 10 desktop/mobile Playwright runs passed on 2026-12-02. This documentation review did not re-run them because the inspected checkout did not contain **node_modules**; therefore the historical report is source evidence, not a new verification result.

---

## 12. Important Features

### 12.1 Standardized EC key generation

Supports P-256, P-384, P-521, and secp256k1. The backend returns standard PEM keys and extracts public x/y coordinates through a JWK export.

### 12.2 ECDH agreement

Shows that each participant can derive the same secret without sending a private key. A shared random salt also produces matching HKDF keys.

### 12.3 Hybrid authenticated encryption

Combines:

    Ephemeral ECDH
        -> HKDF-SHA256
        -> 256-bit AES key
        -> AES-256-GCM
        -> ciphertext + authentication tag

This design uses ECC for key agreement and a symmetric cipher for actual message/file bytes.

### 12.4 Message encryption

Accepts a recipient public key, displays a versioned portable envelope, measures input/output sizes and timing, and decrypts only with the matching private key.

### 12.5 Alice/Bob communication simulation

Demonstrates two participants, bidirectional sending, public channel visibility, tampering rejection, and failure of an unrelated Eve key.

### 12.6 ECDSA signatures

Uses separate signing keys, returns a display digest and signature, verifies the original message, and shows that an edited message fails.

### 12.7 File protection

Encrypts selected file types entirely in memory, packages metadata and the authenticated envelope, returns **.esec**, and verifies the restored SHA-256 checksum.

### 12.8 Curve mathematics

Plots a real curve and enumerates points on a small prime field. It demonstrates point addition, doubling, inverses, infinity, and double-and-add scalar multiplication with visible steps.

### 12.9 Runtime benchmark

Measures actual local ECC/RSA key generation, signing, verification, and serialized sizes rather than presenting fixed claims. Results depend on the current machine, Node.js, OpenSSL, and system load.

### 12.10 Security laboratory

Runs nine real operations that demonstrate confidentiality, integrity, key ownership, signature authentication, validation, randomness, and shared-secret agreement.

### 12.11 Learning and dashboard experience

The learning page provides concepts, a glossary, and quiz. The dashboard turns current-session actions into counts, timings, a simple operation chart, and recent activity.

---

## 13. Dependencies

### 13.1 Root development dependencies

| Package | Why it is needed |
|---|---|
| **concurrently** | Runs frontend and backend development processes together. |
| **@playwright/test** | Provides browser automation, assertions, devices, and web-server management. |

### 13.2 Backend runtime dependencies

| Package/group | Why it is needed |
|---|---|
| **@nestjs/common**, **@nestjs/core** | Nest framework, decorators, dependency injection, controllers, pipes, guards, and exceptions. |
| **@nestjs/platform-express** | Express adapter and file-upload interceptor integration. |
| **@nestjs/config** | Loads environment variables and makes configuration global. |
| **@nestjs/swagger** | Generates OpenAPI documentation and Swagger UI. |
| **class-validator** | Decorator-based request validation. |
| **class-transformer** | Nested DTO transformation. |
| **helmet** | HTTP security headers. |
| **multer** | Multipart upload parsing and memory storage. |
| **reflect-metadata** | Runtime decorator metadata required by Nest. |
| **rxjs** | Observable mapping in the response interceptor. |

Node built-ins such as **crypto**, **worker_threads**, **net**, **Buffer**, and **performance** require no npm package.

### 13.3 Backend development dependencies

| Package/group | Why it is needed |
|---|---|
| **@nestjs/cli** | Development watch mode and compilation. |
| **@nestjs/testing** | Creates test modules and in-process Nest applications. |
| **jest**, **ts-jest** | Backend test runner and TypeScript transformation. |
| **supertest** | HTTP-level API assertions. |
| **typescript** | Compilation and type checking. |
| **@types/** packages | Type information for Node, Express, Multer, Jest, and Supertest. |

### 13.4 Frontend runtime dependencies

| Package/group | Why it is needed |
|---|---|
| **react**, **react-dom** | Component model and browser rendering. |
| **react-router-dom** | Client-side routing. |
| **@reduxjs/toolkit**, **react-redux** | Global non-sensitive UI/session state. |
| **axios** | JSON and multipart HTTP requests. |
| **react-hook-form**, **@hookform/resolvers**, **zod** | Typed client-side form validation. |
| **plotly.js**, **react-plotly.js** | Interactive charts. |
| **framer-motion** | Small visual animations. |
| **lucide-react** | Icons. |

### 13.5 Frontend development dependencies

| Package/group | Why it is needed |
|---|---|
| **vite**, **@vitejs/plugin-react** | Development server, React transform, and production bundling. |
| **typescript** and React/Plotly type packages | Static checking. |
| **tailwindcss**, **postcss**, **autoprefixer** | CSS utility generation and browser prefixing. |
| **vitest**, **jsdom** | Frontend test runner and browser-like environment. |
| **@testing-library/react**, **user-event**, **jest-dom** | Component rendering, user interactions, and DOM assertions. |

---

## 14. Potential Issues and Improvements

This section separates behavior confirmed directly from the current source from optional design improvements. No source file was changed to address these points.

### 14.1 Confirmed issues or limitations

#### 1. P-384 benchmark timeout mismatch

- **frontend/src/services/api.ts** gives ordinary POST requests a 30-second Axios timeout.
- **BenchmarkingService.compare()** permits the P-384/RSA-7680 worker to run for up to 120 seconds.

If RSA-7680 takes more than 30 seconds, the browser reports a timeout while the backend worker may continue. A benchmark-specific client timeout slightly above the backend limit would align both sides.

#### 2. No integrated production frontend server

The root build creates **frontend/dist**, but **frontend/package.json** has no **start** or **preview** script and the Nest backend does not serve the frontend. Development is complete, but production hosting requires an external static server or an added integration.

#### 3. Communication recipient depends on the current selector

In **SecureCommunication.tsx**, **receive()** decides the recipient from the current **sender** state, not from the sender used when the envelope was created. If the user sends a message and changes the sender dropdown before clicking “Receiver decrypts,” the page uses the other private key and reports a failure. Store the intended recipient alongside the envelope.

#### 4. File operations are absent from Dashboard activity

**FileEncryption.tsx** does not dispatch **record()** for successful or failed encrypt/decrypt operations. The Dashboard's activity counts therefore do not represent file work, even though other major crypto pages record activity.

#### 5. Stored benchmark Redux state is not consumed

**Benchmarking.tsx** dispatches **setBenchmark(r)**, but no current component reads **ui.benchmark**. The result already remains in local page state. Either display it on the Dashboard or remove the unused global copy.

#### 6. Restored MIME type is calculated but not sent

**FilesService.decrypt()** returns the package MIME value, but **FilesController.decrypt()** always responds with **application/octet-stream**. The bytes and filename are restored correctly, but the original MIME type is not returned in the HTTP Content-Type header.

#### 7. Backend API tests do not reproduce the complete bootstrap

**backend/test/api.spec.ts** manually creates a Nest test application and adds the prefix, CORS, and validation. It does not add Helmet, **ResponseInterceptor**, or Swagger from **bootstrap()**. Consequently, it tests raw response bodies rather than the production **{ data: ... }** JSON shape and does not cover the full startup configuration.

#### 8. Interface settings are session-only

Theme, sidebar choice, activities, security results, and benchmark state reset on refresh because the Redux store has no persistence. This matches the local-session design, but users may expect theme preference to remain.

#### 9. API has no user access control

The API intentionally has no authentication or authorization. Local binding reduces exposure, but changing **HOST** to a network interface would make every endpoint callable by reachable clients.

#### 10. Source formatting is highly compressed in several files

Many TSX and TypeScript files place large components or complete modules on one line. The code works, but reviews, debugging, merge conflict resolution, and line-level coverage are harder than with consistent automated formatting.

### 14.2 Test coverage gaps

The existing suites are useful and the recorded report is successful, but the following source paths are not directly verified in depth:

- **POST /keys/validate**
- **POST /key-exchange/derive**
- P-384/P-521/secp256k1 end-to-end UI/API flows.
- Successful P-384/RSA-7680 benchmark completion.
- Rate-limit behavior at and above 120 requests.
- Helmet headers and the global response wrapper through **bootstrap()**.
- Maximum-size upload boundaries and malformed oversized **.esec** packages.
- Clipboard/download failure handling.
- Accessibility beyond role-based selectors.

These are coverage gaps, not proof that the features are broken.

### 14.3 Suggested improvements

#### Security and deployment

- Keep the default local bind address.
- If remote deployment is required, add TLS, real authentication, authorization, CSRF considerations where relevant, request logging policy, and stricter origin configuration.
- Do not send private keys to a server in a production design. Perform sensitive operations in a trusted client, hardware-backed store, or carefully designed service boundary.
- Add authenticated public-key identity, certificates, or a trusted directory for the communication simulation.
- Validate configured numeric environment variables and fail startup on invalid values.
- Consider standard rate-limiting middleware or an external shared store if multiple backend processes are introduced.

#### Code quality

- Add Prettier and ESLint and format the compressed files.
- Split very large page components into smaller form, result, and chart components.
- Replace activity-label string matching with typed operation identifiers.
- Remove unused imports/helpers or use them consistently.
- Add explicit API response interfaces shared between frontend and backend, possibly through a small shared workspace package.

#### User experience

- Add key/file import validation feedback before an operation is submitted.
- Provide a UI curve selector for ECDH and signatures.
- Preserve theme preference without persisting sensitive data.
- Reset stale Eve/interception results when a new communication session starts.
- Add progress/cancellation messaging for long P-384 benchmarks.
- Display the original restored MIME type when appropriate.

#### Testing

- Export a reusable application factory so tests and production apply the same middleware, pipes, guards, interceptors, and Swagger-related setup.
- Add API contract tests for the **data** wrapper and binary headers.
- Add boundary/property tests for curve arithmetic and envelope validation.
- Add e2e cases for changing sender after send, API timeouts, all supported curves, and malformed packages.
- Run tests in continuous integration on the minimum documented Node version.

#### Documentation and maintainability

- Add an **engines** field to package manifests to enforce the documented Node/npm minimum.
- Add a production deployment guide only after a supported deployment model is chosen.
- Keep the short documents in **docs/** synchronized with code and this complete reference.

---

## 15. Conclusion

EllipticSecure is a well-scoped educational full-stack cryptography toolkit. React provides guided pages, diagrams, charts, forms, downloads, and session feedback. A central Axios client connects those pages to a modular NestJS API. Nest controllers validate input and delegate to focused services. Those services use Node.js/OpenSSL for real key generation, ECDH, HKDF, AES-GCM, ECDSA, hashing, and RSA/ECC measurement.

The most important internal connection is the reusable hybrid-encryption service:

- Message encryption uses it directly.
- File protection wraps it around file bytes.
- The communication simulator uses the same message endpoints.
- The security laboratory reuses it to prove correct-key, wrong-key, tampering, and randomness behavior.

The signature service is similarly reused by the signature page and security lab. The visualization module remains deliberately separate from real cryptography, while the benchmark runs in a worker so expensive RSA generation does not block ordinary API work.

There is no hidden persistence layer: data moves from the browser to the local API, is processed in memory, and is returned. That makes the project easy to run and understand, but it also defines its limits. It has no identity system, permanent storage, authenticated key directory, or production end-to-end messaging. Within its stated educational purpose, the code demonstrates how mathematical concepts, real cryptographic primitives, REST APIs, frontend state, validation, security controls, and automated tests fit together in one application.
