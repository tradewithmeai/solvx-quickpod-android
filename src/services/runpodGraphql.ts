import { RUNPOD_GRAPHQL_URL } from '../constants/api';
import { GPU_PRICES } from '../constants/gpuPrices';

export interface GpuOption {
  id: string;
  displayName: string;
  vramGb: number;
  priceHr: number;
  secure: boolean;
}

const GPU_TYPES_QUERY = `
  query GpuTypes {
    gpuTypes {
      id
      displayName
      memoryInGb
      secureCloud
      communityCloud
    }
  }
`;

export async function fetchAvailableGpus(
  apiKey: string,
  minVramGb: number = 0,
): Promise<GpuOption[]> {
  const res = await fetch(RUNPOD_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query: GPU_TYPES_QUERY }),
  });

  if (!res.ok) throw new Error(`GPU fetch failed: ${res.status}`);

  const json = await res.json();
  const gpuTypes: any[] = json?.data?.gpuTypes ?? [];

  const results: GpuOption[] = [];

  for (const gpu of gpuTypes) {
    const vram = gpu.memoryInGb ?? 0;
    const gpuId: string = gpu.id ?? '';

    if (!gpu.secureCloud && !gpu.communityCloud) continue;
    if (vram < minVramGb) continue;
    if (!(gpuId in GPU_PRICES)) continue;

    results.push({
      id: gpuId,
      displayName: gpu.displayName ?? gpuId,
      vramGb: vram,
      priceHr: GPU_PRICES[gpuId],
      secure: gpu.secureCloud ?? false,
    });
  }

  results.sort((a, b) => a.priceHr - b.priceHr);
  return results;
}
