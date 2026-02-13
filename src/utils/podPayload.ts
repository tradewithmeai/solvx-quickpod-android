import { HF_MODEL_ID } from '../constants/model';

/**
 * Build the pod creation payload - exact replica of Python launcher.py.
 */
export function buildPodPayload(
  gpuType: string,
  gpuCount: number,
  vllmApiKey: string,
  runpodApiKey: string,
  secure: boolean,
): Record<string, any> {
  const gpuMemoryUtilization = '0.9';

  // Idle watchdog - auto-terminates pod if no client connects for 15 min
  const idleWatchdog = [
    '(',
    '  IDLE_LIMIT=900;',
    '  LAST_ACTIVE=$(date +%s);',
    '  sleep 600;',
    '  while true; do',
    '    sleep 120;',
    '    CONNS=$(ss -tn state established \'sport = :8000\' 2>/dev/null | tail -n +2 | wc -l);',
    '    NOW=$(date +%s);',
    '    if [ "$CONNS" -gt "0" ]; then',
    '      LAST_ACTIVE=$NOW;',
    '    fi;',
    '    IDLE=$((NOW - LAST_ACTIVE));',
    '    if [ "$IDLE" -gt "$IDLE_LIMIT" ]; then',
    '      curl -s -X DELETE "https://rest.runpod.io/v1/pods/$RUNPOD_POD_ID"',
    '        -H "Authorization: Bearer $RUNPOD_TERMINATE_KEY"',
    '        -H "Content-Type: application/json" > /dev/null 2>&1;',
    '      exit 0;',
    '    fi;',
    '  done',
    ') &',
  ].join(' ');

  const startupCmd = [
    idleWatchdog,
    "echo '=== Starting vLLM Setup ==='",
    'pip install -q --upgrade pip',
    'pip install -q vllm',
    "echo 'Downloading model from HuggingFace...'",
    `python3 -m vllm.entrypoints.openai.api_server`,
    `--model ${HF_MODEL_ID}`,
    '--quantization awq',
    '--dtype auto',
    `--gpu-memory-utilization ${gpuMemoryUtilization}`,
    `--tensor-parallel-size ${gpuCount}`,
    '--host 0.0.0.0',
    '--port 8000',
    `--api-key ${vllmApiKey}`,
  ].join(' && ');

  // Fix: the vllm command args should not be joined with &&
  // Rebuild properly: watchdog, then pip steps joined with &&,
  // then the vllm server command (single long command with flags)
  const vllmCmd = [
    `python3 -m vllm.entrypoints.openai.api_server`,
    `--model ${HF_MODEL_ID}`,
    `--quantization awq`,
    `--dtype auto`,
    `--gpu-memory-utilization ${gpuMemoryUtilization}`,
    `--tensor-parallel-size ${gpuCount}`,
    `--host 0.0.0.0`,
    `--port 8000`,
    `--api-key ${vllmApiKey}`,
  ].join(' ');

  const dockerCmd = [
    idleWatchdog,
    "echo '=== Starting vLLM Setup ==='",
    'pip install -q --upgrade pip',
    'pip install -q vllm',
    "echo 'Downloading model from HuggingFace...'",
    vllmCmd,
  ].join(' && ');

  return {
    cloudType: secure ? 'SECURE' : 'COMMUNITY',
    interruptible: false,
    computeType: 'GPU',
    gpuCount,
    gpuTypeIds: [gpuType],
    containerDiskInGb: 50,
    imageName: 'runpod/pytorch:2.1.0-py3.10-cuda11.8.0-devel',
    supportPublicIp: true,
    ports: ['8000/http'],
    env: {
      TENSOR_PARALLEL_SIZE: String(gpuCount),
      VLLM_API_KEY: vllmApiKey,
      HF_HOME: '/root/.cache/huggingface',
      RUNPOD_TERMINATE_KEY: runpodApiKey,
    },
    dockerStartCmd: ['/bin/bash', '-c', dockerCmd],
  };
}
