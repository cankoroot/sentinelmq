export interface SimulatorInput {
  workers: number;
  backoffMs: number;
  failureRatePct: number;
}

export interface SimulatorEstimate {
  effectiveThroughput: number;
  dlqEstimate: number;
  claimMs: number;
  successPct: number;
}

export interface SimulatorResult {
  preset: string;
  workers: number;
  backoffMs: number;
  failureRatePct: number;
  estimated: SimulatorEstimate;
  workerLoads: number[];
}

export const SIMULATOR_LIMITS = {
  workers: { min: 1, max: 16, step: 1, defaultValue: 4 },
  backoffMs: { min: 50, max: 2000, step: 50, defaultValue: 200 },
  failureRatePct: { min: 0, max: 40, step: 1, defaultValue: 8 },
} as const;

export const DEFAULT_SIMULATOR_INPUT: SimulatorInput = {
  workers: SIMULATOR_LIMITS.workers.defaultValue,
  backoffMs: SIMULATOR_LIMITS.backoffMs.defaultValue,
  failureRatePct: SIMULATOR_LIMITS.failureRatePct.defaultValue,
};

export function clamp(value: number, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return min;
  const clamped = Math.min(max, Math.max(min, value));
  return clamped === 0 ? 0 : clamped;
}

function getPresetName(input: SimulatorInput): string {
  if (
    input.workers === DEFAULT_SIMULATOR_INPUT.workers &&
    input.backoffMs === DEFAULT_SIMULATOR_INPUT.backoffMs &&
    input.failureRatePct === DEFAULT_SIMULATOR_INPUT.failureRatePct
  ) {
    return "balanced-pg-default";
  }
  if (input.workers >= 12 && input.failureRatePct <= 5) {
    return "high-throughput-burst";
  }
  if (input.failureRatePct >= 20) {
    return "degraded-downstream";
  }
  if (input.backoffMs >= 1000) {
    return "conservative-backoff";
  }
  return "custom-tuning";
}

/**
 * Pure deterministic client-side estimator for PostgreSQL SKIP LOCKED queue behavior.
 * Calibrated for defaults (4, 200, 8) => throughput ~1071/m, claimMs 14, successPct 99.64, dlqEstimate 3.
 */
export function simulateQueue(rawInput: SimulatorInput): SimulatorResult {
  const workers = Math.round(
    clamp(rawInput.workers, SIMULATOR_LIMITS.workers.min, SIMULATOR_LIMITS.workers.max)
  );
  const backoffMs = Math.round(
    clamp(rawInput.backoffMs, SIMULATOR_LIMITS.backoffMs.min, SIMULATOR_LIMITS.backoffMs.max)
  );
  const failureRatePct = Math.round(
    clamp(
      rawInput.failureRatePct,
      SIMULATOR_LIMITS.failureRatePct.min,
      SIMULATOR_LIMITS.failureRatePct.max
    )
  );

  const backoffPenalty = 1 / (1 + (backoffMs / 2000) * 0.55);
  const failurePenalty = 1 - (failureRatePct / 100) * 0.85;
  const effectiveThroughput = Math.max(
    1,
    Math.round(workers * 303 * backoffPenalty * failurePenalty)
  );

  const claimMs = Math.max(
    4,
    Math.round(9 + workers * 0.95 + failureRatePct * 0.14 + (backoffMs / 2000) * 0.8)
  );

  const retryRecovery = 1 - (backoffMs / 2000) * 0.18;
  const rawDlqRatio =
    failureRatePct === 0
      ? 0
      : Math.pow(failureRatePct / 100, 2.225) * retryRecovery;
  const clampedDlqRatio = clamp(rawDlqRatio, 0, 0.35);

  const successPct =
    failureRatePct === 0
      ? 100
      : Number((100 - clampedDlqRatio * 100).toFixed(2));

  const dlqEstimate =
    failureRatePct === 0
      ? 0
      : Math.max(0, Math.floor(effectiveThroughput * clampedDlqRatio));

  // Deterministic per-worker load distribution (shows slight realistic skew across workers)
  const baseUtilization = clamp(
    42 + workers * 2.4 + failureRatePct * 0.85 - (backoffMs / 2000) * 14,
    18,
    98
  );

  const workerLoads: number[] = Array.from({ length: workers }, (_, idx) => {
    const wave = Math.sin((idx + 1) * 1.7 + workers * 0.5 + failureRatePct * 0.3) * 11;
    const drain = (idx / Math.max(1, workers)) * 6;
    return Math.round(clamp(baseUtilization + wave - drain, 14, 99));
  });

  return {
    preset: getPresetName({ workers, backoffMs, failureRatePct }),
    workers,
    backoffMs,
    failureRatePct,
    estimated: {
      effectiveThroughput,
      dlqEstimate,
      claimMs,
      successPct,
    },
    workerLoads,
  };
}
