export const RUNPOD_GRAPHQL_URL = 'https://api.runpod.io/graphql';
export const RUNPOD_REST_URL = 'https://rest.runpod.io/v1/pods';
export const RUNPOD_REFERRAL_URL = 'https://runpod.io?ref=q04x36mf';
export const RUNPOD_SETTINGS_URL = 'https://www.runpod.io/console/user/settings';

export const PROXY_BASE = (podId: string) =>
  `https://${podId}-8000.proxy.runpod.net`;

export const VLLM_MODELS_URL = (podId: string) =>
  `${PROXY_BASE(podId)}/v1/models`;

export const VLLM_CHAT_URL = (podId: string) =>
  `${PROXY_BASE(podId)}/v1/chat/completions`;

export const POD_POLL_INTERVAL_MS = 3000;
export const HEALTH_POLL_INTERVAL_MS = 10000;
export const REQUEST_TIMEOUT_MS = 30000;
