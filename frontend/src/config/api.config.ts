/**
 * Enterprise API Configuration for GaviTasks
 * Supports dynamic environment variables, production reverse-proxying,
 * and seamless fallback across local development, Docker, and cloud deployments.
 */
export const API_BASE_URL: string =
  (import.meta.env.VITE_API_URL as string) ||
  (import.meta.env.PROD ? '/api/v1' : 'http://localhost:8000/api/v1');
