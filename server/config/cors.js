const normalizeOrigin = (origin) =>
  typeof origin === 'string' ? origin.replace(/\/$/, '') : origin;

export const getAllowedOrigins = () =>
  [
    'http://localhost:5173',
    'http://localhost:3000',
    'https://reviwa.netlify.app',
    process.env.CLIENT_URL
  ]
    .filter(Boolean)
    .map(normalizeOrigin);

export const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  const normalizedOrigin = normalizeOrigin(origin);
  if (getAllowedOrigins().includes(normalizedOrigin)) return true;

  return /^https:\/\/[a-z0-9-]+--reviwa\.netlify\.app$/i.test(normalizedOrigin);
};
