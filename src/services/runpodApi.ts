import { RUNPOD_REST_URL, REQUEST_TIMEOUT_MS } from '../constants/api';

function headers(apiKey: string) {
  return {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };
}

export async function createPod(
  apiKey: string,
  payload: Record<string, any>,
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(RUNPOD_REST_URL, {
      method: 'POST',
      headers: headers(apiKey),
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (res.status !== 200 && res.status !== 201) {
      const text = await res.text();
      throw new Error(`Create pod failed (${res.status}): ${text}`);
    }

    const data = await res.json();
    return data.id;
  } finally {
    clearTimeout(timeout);
  }
}

export interface PodInfo {
  id: string;
  desiredStatus: string;
  machineId: string | null;
  lastStartedAt: string | null;
  publicIp: string | null;
}

export async function getPodStatus(
  apiKey: string,
  podId: string,
): Promise<PodInfo | null> {
  try {
    const res = await fetch(`${RUNPOD_REST_URL}/${podId}`, {
      headers: headers(apiKey),
    });

    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Pod status failed: ${res.status}`);

    const data = await res.json();
    return {
      id: data.id,
      desiredStatus: data.desiredStatus ?? '',
      machineId: data.machineId ?? null,
      lastStartedAt: data.lastStartedAt ?? null,
      publicIp: data.publicIp ?? null,
    };
  } catch {
    return null;
  }
}

export async function deletePod(
  apiKey: string,
  podId: string,
): Promise<boolean> {
  try {
    const res = await fetch(`${RUNPOD_REST_URL}/${podId}`, {
      method: 'DELETE',
      headers: headers(apiKey),
    });
    return res.status === 200 || res.status === 204 || res.status === 404;
  } catch {
    return false;
  }
}
