import { deploymentMode } from '@sunarc/platform-ui';
import { appDefaults } from '../app.config';

declare global {
  interface Window {
    __ENV__?: Record<string, string | undefined>;
  }
}

export function env(...keys: string[]): string | undefined {
  for (const source of [window.__ENV__, import.meta.env]) {
    for (const key of keys) {
      const value: unknown = source?.[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
    }
  }
}

export const DEPLOYMENT_MODE = deploymentMode(env('VITE_DEPLOYMENT_MODE'));
export const SIGN_IN_HELP_URL = env('VITE_SIGN_IN_HELP_URL');

const configuredAppId = env('VITE_APP_ID', 'VITE_APPLICATION_CODE')?.toLowerCase();
export const APP_ID = configuredAppId === 'linkedin_postpilot' || configuredAppId === 'linkedin_post_pilot'
  ? appDefaults.id
  : configuredAppId || appDefaults.id;
export const APPLICATION_CODE = APP_ID;
export const APP_NAME = env('VITE_APP_NAME') || appDefaults.name;
export const AUTH_LOGO_URL = env('VITE_AUTH_LOGO_URL') || '/brand/logo.svg';
export const AUTH_IMAGE_URL = env('VITE_AUTH_IMAGE_URL') || '/brand/auth-art.svg';
export const TOKEN_KEY = `saas_token_${APP_ID}`;
export const SAAS_API_BASE_URL = (env('VITE_SAAS_API_URL', 'VITE_SAAS_API_BASE_URL') || 'http://localhost:8000').replace(/\/+$/, '');
export const APP_API_BASE_URL = (env('VITE_APP_API_URL', ...appDefaults.domainEnvKeys, 'VITE_API_BASE_URL') || appDefaults.domainUrl).replace(/\/+$/, '');

export const SAAS_CONFIG = {
  appId: APP_ID,
  saasBaseUrl: SAAS_API_BASE_URL,
  domainBaseUrl: APP_API_BASE_URL,
  tokenStorageKey: TOKEN_KEY,
  demoStorageKey: `saas_demo_mode_${APP_ID}`,
};
