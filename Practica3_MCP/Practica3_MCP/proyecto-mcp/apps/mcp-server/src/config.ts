import { config as loadEnv } from 'dotenv';

loadEnv();

const toNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export const appConfig = {
  port: toNumber(process.env.PORT, 3001),
  backendBaseUrl: process.env.BACKEND_BASE_URL ?? 'http://localhost:3002',
  maxPostulacionesPerVacante: toNumber(
    process.env.MAX_POSTULACIONES_PER_VACANTE,
    5,
  ),
};
