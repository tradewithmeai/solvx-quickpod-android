import { VLLM_MODELS_URL } from '../constants/api';

export async function checkModelReady(
  podId: string,
  vllmKey: string,
): Promise<boolean> {
  try {
    const res = await fetch(VLLM_MODELS_URL(podId), {
      headers: { Authorization: `Bearer ${vllmKey}` },
    });
    if (res.status >= 500) return false;
    if (!res.ok) return false;
    const data = await res.json();
    return (data?.data?.length ?? 0) > 0;
  } catch {
    return false;
  }
}
