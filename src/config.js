// Set per environment by the pipeline; see .github/workflows/cd.yml.
export const config = {
  environment: import.meta.env.VITE_APP_ENV || 'development',
  commit: (import.meta.env.VITE_COMMIT_SHA || 'local').slice(0, 7),
};
