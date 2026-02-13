/** Static GPU pricing lookup (RunPod API does not expose prices). */
export const GPU_PRICES: Record<string, number> = {
  // 6-12 GB
  'NVIDIA RTX A2000': 0.12,
  'NVIDIA GeForce RTX 3070': 0.16,
  'NVIDIA GeForce RTX 3080': 0.19,
  'NVIDIA GeForce RTX 3080 Ti': 0.22,
  'NVIDIA GeForce RTX 4070 Ti': 0.28,
  // 16 GB
  'NVIDIA RTX A4000': 0.24,
  'NVIDIA GeForce RTX 4080': 0.36,
  'NVIDIA GeForce RTX 4080 SUPER': 0.39,
  'NVIDIA RTX 2000 Ada Generation': 0.29,
  // 20 GB
  'NVIDIA RTX 4000 Ada Generation': 0.34,
  'NVIDIA RTX 4000 SFF Ada Generation': 0.29,
  'NVIDIA RTX A4500': 0.34,
  // 24 GB
  'NVIDIA GeForce RTX 3090': 0.44,
  'NVIDIA GeForce RTX 3090 Ti': 0.49,
  'NVIDIA GeForce RTX 4090': 0.69,
  'NVIDIA RTX A5000': 0.47,
  'NVIDIA L4': 0.44,
  // 32+ GB
  'NVIDIA GeForce RTX 5090': 1.19,
  // 48 GB
  'NVIDIA A40': 0.79,
  'NVIDIA L40': 0.89,
  'NVIDIA L40S': 0.94,
  'NVIDIA RTX A6000': 0.79,
  'NVIDIA RTX 6000 Ada Generation': 1.14,
  // 80+ GB
  'NVIDIA RTX PRO 6000 Blackwell Server Edition': 1.49,
  'NVIDIA A100 80GB PCIe': 1.64,
  'NVIDIA A100-SXM4-80GB': 1.94,
  'NVIDIA H100 PCIe': 2.69,
  'NVIDIA H100 80GB HBM3': 3.49,
  'NVIDIA H200': 4.49,
};
