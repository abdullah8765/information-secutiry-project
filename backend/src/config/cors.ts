export const LOCAL_FRONTEND_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
];

export function allowedFrontendOrigins(configured = ''): string[] {
  const additional = configured.split(',').map(origin => origin.trim()).filter(Boolean);
  return [...new Set([...LOCAL_FRONTEND_ORIGINS, ...additional])];
}

export function localCorsOptions(configured = '') {
  return {
    origin: allowedFrontendOrigins(configured),
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Accept', 'Content-Type'],
    exposedHeaders: ['Content-Disposition', 'X-File-SHA256'],
    credentials: false,
  };
}
