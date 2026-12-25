"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, Send, ShieldCheck } from "lucide-react";
import {
  clamp,
  DEFAULT_SIMULATOR_INPUT,
  SIMULATOR_LIMITS,
  simulateQueue,
  type SimulatorInput,
} from "@/lib/simulator";
import { signHmacSha256 } from "@/lib/hmac";
import { CornerFrame } from "@/components/ui/CornerFrame";

type DispatchState =
  | "PENDING"
  | "CLAIMED"
  | "HMAC_SIGNED"
  | "RETRY"
  | "DELIVERED"
  | "DLQ";

interface DispatchLogEntry {
  id: string;
  state: DispatchState;
  timeOffsetMs: number;
  message: string;
  detail?: string;
}

// Public placeholder secret strictly for client-side demo signing (not a real credential).
const DEMO_SECRET = "whsec_sentinel_demo_9f4e2a8c";
const MAX_RETRY_ATTEMPTS = 3;

const STATE_BADGE_CLASS: Record<DispatchState, string> = {
  PENDING: "border-[#33363E] text-[#9CA3AF]",
  CLAIMED: "border-[#6B7280] text-[#F3F4F6]",
  HMAC_SIGNED: "border-[#FF5500]/70 bg-[#FF5500]/10 text-[#FF5500]",
  RETRY: "border-[#F59E0B]/70 bg-[#F59E0B]/10 text-[#FBBF24]",
  DELIVERED: "border-[#FF5500] bg-[#FF5500]/15 text-[#FF5500]",
  DLQ: "border-[#EF4444]/70 bg-[#EF4444]/10 text-[#F87171]",
};

export function QueueSimulator() {
  const [input, setInput] = useState<SimulatorInput>(DEFAULT_SIMULATOR_INPUT);
  const [isDispatching, setIsDispatching] = useState(false);
  const [dispatchLogs, setDispatchLogs] = useState<DispatchLogEntry[]>([]);
  const [lastSignature, setLastSignature] = useState<string | null>(null);
  const [lastEngine, setLastEngine] = useState<"webcrypto" | "js-fallback" | null>(
    null
  );
  const [lastEventId, setLastEventId] = useState<string | null>(null);
  const [lastTimestamp, setLastTimestamp] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"simulator" | "hmac">("simulator");

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const eventCounterRef = useRef(1);
  const dispatchRunIdRef = useRef(0);
  const isMountedRef = useRef(true);

  const clearScheduledTimers = () => {
    for (const timer of timersRef.current) {
      clearTimeout(timer);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      dispatchRunIdRef.current += 1;
      clearScheduledTimers();
    };
  }, []);

  const result = useMemo(() => simulateQueue(input), [input]);

  const jsonOutput = useMemo(
    () =>
      JSON.stringify(
        {
          preset: result.preset,
          workers: result.workers,
          backoffMs: result.backoffMs,
          failureRatePct: result.failureRatePct,
          estimated: {
            effectiveThroughput: result.estimated.effectiveThroughput,
            dlqEstimate: result.estimated.dlqEstimate,
            claimMs: result.estimated.claimMs,
            successPct: result.estimated.successPct,
          },
        },
        null,
        2
      ),
    [result]
  );

  const handleReset = () => {
    dispatchRunIdRef.current += 1;
    clearScheduledTimers();
    setInput(DEFAULT_SIMULATOR_INPUT);
    setIsDispatching(false);
    setDispatchLogs([]);
    setLastSignature(null);
    setLastEngine(null);
    setLastEventId(null);
    setLastTimestamp(null);
  };

  const handleDispatchEvent = async () => {
    const runId = dispatchRunIdRef.current + 1;
    dispatchRunIdRef.current = runId;
    clearScheduledTimers();
    setActiveTab("hmac");
    setIsDispatching(true);
    setDispatchLogs([]);

    const seq = eventCounterRef.current;
    eventCounterRef.current += 1;

    const eventId = `evt_${String(seq).padStart(4, "0")}_pg`;
    const workerId = `W-${String(((seq - 1) % result.workers) + 1).padStart(2, "0")}`;
    const timestampSec = Math.floor(Date.now() / 1000);
    const payload = JSON.stringify({
      id: eventId,
      type: "invoice.paid",
      attempt_limit: MAX_RETRY_ATTEMPTS,
      region: "eu-central-1",
    });

    let signed: { signature: string; engine: "webcrypto" | "js-fallback" };
    try {
      signed = await signHmacSha256(DEMO_SECRET, timestampSec, payload);
    } catch {
      if (isMountedRef.current && dispatchRunIdRef.current === runId) {
        setIsDispatching(false);
      }
      return;
    }

    if (!isMountedRef.current || dispatchRunIdRef.current !== runId) {
      return;
    }

    const { signature, engine } = signed;

    setLastEventId(eventId);
    setLastTimestamp(timestampSec);
    setLastSignature(signature);
    setLastEngine(engine);

    const scheduleStep = (delayMs: number, entry: DispatchLogEntry, done = false) => {
      const timer = setTimeout(() => {
        if (!isMountedRef.current || dispatchRunIdRef.current !== runId) {
          return;
        }
        setDispatchLogs((prev) => [...prev, entry]);
        if (done) {
          setIsDispatching(false);
        }
      }, delayMs);
      timersRef.current.push(timer);
    };

    const failThreshold = result.failureRatePct / 100;
    const baseRoll = ((seq * 37 + result.workers * 13 + result.failureRatePct * 7) % 100) / 100;

    // 1. PENDING
    scheduleStep(0, {
      id: `${eventId}-pending`,
      state: "PENDING",
      timeOffsetMs: 0,
      message: `Olay webhook_deliveries tablosuna ACID transaction ile yazıldı.`,
      detail: `id=${eventId} · idempotency_key=idem_${eventId}`,
    });

    // 2. CLAIMED
    const claimAt = 240;
    scheduleStep(claimAt, {
      id: `${eventId}-claimed`,
      state: "CLAIMED",
      timeOffsetMs: result.estimated.claimMs,
      message: `${workerId} işçisi FOR UPDATE SKIP LOCKED ile satırı kilit çatışmasız aldı.`,
      detail: `claim_latency=${result.estimated.claimMs}ms · workers=${result.workers}`,
    });

    // 3. HMAC_SIGNED
    const signAt = 520;
    scheduleStep(signAt, {
      id: `${eventId}-signed`,
      state: "HMAC_SIGNED",
      timeOffsetMs: result.estimated.claimMs + 1,
      message: `Zaman damgalı HMAC-SHA256 imzası üretildi (${engine === "webcrypto" ? "Web Crypto API" : "JS SHA-256 fallback"}).`,
      detail: `X-Sentinel-Signature: t=${timestampSec},v1=${signature.slice(0, 24)}...`,
    });

    // Determine outcome based on selected failureRatePct
    const shouldFailAttempt1 = failThreshold > 0 && (baseRoll < failThreshold || failThreshold >= 0.25);

    if (!shouldFailAttempt1) {
      scheduleStep(
        860,
        {
          id: `${eventId}-delivered`,
          state: "DELIVERED",
          timeOffsetMs: result.estimated.claimMs + 42,
          message: `Abone uç noktası HTTP 200 OK döndü. Teslimat tamamlandı.`,
          detail: `deneme=1/${MAX_RETRY_ATTEMPTS} · status=DELIVERED`,
        },
        true
      );
      return;
    }

    // Retry path with exponential backoff
    let elapsedVisual = 880;
    let simulatedOffset = result.estimated.claimMs + 120;

    for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS - 1; attempt += 1) {
      const waitMs = Math.round(result.backoffMs * Math.pow(2, attempt - 1));
      simulatedOffset += waitMs;

      scheduleStep(elapsedVisual, {
        id: `${eventId}-retry-${attempt}`,
        state: "RETRY",
        timeOffsetMs: simulatedOffset,
        message: `HTTP 503 alındı. Üstel geri çekilme ile deneme #${attempt + 1} planlandı.`,
        detail: `backoff=${waitMs}ms · next_attempt_at=+${waitMs}ms`,
      });

      elapsedVisual += 460;

      const attemptRoll = ((baseRoll * 100 + attempt * 29) % 100) / 100;
      const recovers = attemptRoll >= failThreshold * 1.15;

      if (recovers) {
        scheduleStep(
          elapsedVisual,
          {
            id: `${eventId}-delivered-retry`,
            state: "DELIVERED",
            timeOffsetMs: simulatedOffset + 38,
            message: `Yeniden denemede HTTP 200 OK alındı. Olay başarıyla teslim edildi.`,
            detail: `deneme=${attempt + 1}/${MAX_RETRY_ATTEMPTS} · status=DELIVERED`,
          },
          true
        );
        return;
      }
    }

    // Exceeded retries -> DLQ
    scheduleStep(
      elapsedVisual,
      {
        id: `${eventId}-dlq`,
        state: "DLQ",
        timeOffsetMs: simulatedOffset + 25,
        message: `Maksimum deneme sayısına (${MAX_RETRY_ATTEMPTS}) ulaşıldı. Olay Dead-Letter Queue'ya taşındı.`,
        detail: `error=UPSTREAM_503 · action=MANUAL_REPLAY_READY`,
      },
      true
    );
  };

  return (
    <section
      id="live-demo"
      aria-label="Canlı deney alanı ve kuyruk simülatörü"
      className="scroll-mt-8 border-t border-[#22242A] py-12 sm:py-16"
    >
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#FF5500]">
            04 // CANLI DENEY ALANI
          </p>
          <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-[#6B7280]">
            SENTINELMQ // CANLI DENEY ALANI
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#F3F4F6] sm:text-3xl">
            PostgreSQL SKIP LOCKED Kuyruk Simülatörü
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9CA3AF]">
            İşçi sayısı, geri çekilme süresi ve hata oranının kilit çatışmasız
            kuyruk verimine etkisini inceleyin.
          </p>
        </div>

        <div className="shrink-0">
          <span className="inline-flex items-center rounded-[2px] border border-[#FF5500] bg-[#FF5500]/10 px-3 py-1.5 font-mono text-[11px] font-medium tracking-[0.12em] text-[#FF5500]">
            SKIP LOCKED KUYRUK
          </span>
        </div>
      </div>

      {/* Main simulator container */}
      <CornerFrame className="overflow-hidden bg-[#111215]">
        {/* Mode tab bar */}
        <div
          role="tablist"
          aria-label="Simülatör görünümleri"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[#22242A] bg-[#0D0D0F] px-4 py-2.5 sm:px-5"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "simulator"}
              onClick={() => setActiveTab("simulator")}
              className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] transition-colors ${
                activeTab === "simulator"
                  ? "border-[#FF5500] bg-[#FF5500]/10 text-[#FF5500]"
                  : "border-[#22242A] text-[#9CA3AF] hover:border-[#4B505C] hover:text-[#F3F4F6]"
              }`}
            >
              01 // KUYRUK PARAMETRELERİ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "hmac"}
              onClick={() => setActiveTab("hmac")}
              className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] transition-colors ${
                activeTab === "hmac"
                  ? "border-[#FF5500] bg-[#FF5500]/10 text-[#FF5500]"
                  : "border-[#22242A] text-[#9CA3AF] hover:border-[#4B505C] hover:text-[#F3F4F6]"
              }`}
            >
              02 // HMAC &amp; WEBHOOK TESTİ
            </button>
          </div>

          <button
            type="button"
            onClick={handleDispatchEvent}
            disabled={isDispatching}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#FF5500] bg-[#FF5500] px-3 py-1.5 font-mono text-[11px] font-medium tracking-[0.08em] text-[#0A0A0B] transition-colors hover:bg-[#F95700] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isDispatching ? "GÖNDERİLİYOR..." : "Örnek Event Gönder"}</span>
          </button>
        </div>

        {/* Two-column simulation dashboard */}
        <div className="grid grid-cols-1 divide-y divide-[#22242A] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left Panel: Controls */}
          <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-5">
            <div className="space-y-6">
              {/* WORKERS */}
              <div>
                <div className="mb-2.5 flex items-center justify-between font-mono text-xs">
                  <label
                    htmlFor="slider-workers"
                    className="tracking-[0.12em] text-[#9CA3AF]"
                  >
                    WORKERS
                  </label>
                  <span className="font-semibold text-[#F3F4F6] tabular-nums">
                    {result.workers}
                  </span>
                </div>
                <input
                  id="slider-workers"
                  type="range"
                  className="sentinel-slider"
                  min={SIMULATOR_LIMITS.workers.min}
                  max={SIMULATOR_LIMITS.workers.max}
                  step={SIMULATOR_LIMITS.workers.step}
                  value={input.workers}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      workers: Math.round(
                        clamp(
                          Number(e.target.value),
                          SIMULATOR_LIMITS.workers.min,
                          SIMULATOR_LIMITS.workers.max
                        )
                      ),
                    }))
                  }
                />
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#6B7280] tabular-nums">
                  <span>{SIMULATOR_LIMITS.workers.min}</span>
                  <span>{SIMULATOR_LIMITS.workers.max}</span>
                </div>
              </div>

              {/* BACKOFF (MS) */}
              <div>
                <div className="mb-2.5 flex items-center justify-between font-mono text-xs">
                  <label
                    htmlFor="slider-backoff"
                    className="tracking-[0.12em] text-[#9CA3AF]"
                  >
                    BACKOFF (MS)
                  </label>
                  <span className="font-semibold text-[#F3F4F6] tabular-nums">
                    {result.backoffMs} ms
                  </span>
                </div>
                <input
                  id="slider-backoff"
                  type="range"
                  className="sentinel-slider"
                  min={SIMULATOR_LIMITS.backoffMs.min}
                  max={SIMULATOR_LIMITS.backoffMs.max}
                  step={SIMULATOR_LIMITS.backoffMs.step}
                  value={input.backoffMs}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      backoffMs: Math.round(
                        clamp(
                          Number(e.target.value),
                          SIMULATOR_LIMITS.backoffMs.min,
                          SIMULATOR_LIMITS.backoffMs.max
                        )
                      ),
                    }))
                  }
                />
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#6B7280] tabular-nums">
                  <span>{SIMULATOR_LIMITS.backoffMs.min} ms</span>
                  <span>{SIMULATOR_LIMITS.backoffMs.max} ms</span>
                </div>
              </div>

              {/* FAILURE RATE (%) */}
              <div>
                <div className="mb-2.5 flex items-center justify-between font-mono text-xs">
                  <label
                    htmlFor="slider-failure"
                    className="tracking-[0.12em] text-[#9CA3AF]"
                  >
                    FAILURE RATE (%)
                  </label>
                  <span className="font-semibold text-[#FF5500] tabular-nums">
                    %{result.failureRatePct}
                  </span>
                </div>
                <input
                  id="slider-failure"
                  type="range"
                  className="sentinel-slider"
                  min={SIMULATOR_LIMITS.failureRatePct.min}
                  max={SIMULATOR_LIMITS.failureRatePct.max}
                  step={SIMULATOR_LIMITS.failureRatePct.step}
                  value={input.failureRatePct}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      failureRatePct: Math.round(
                        clamp(
                          Number(e.target.value),
                          SIMULATOR_LIMITS.failureRatePct.min,
                          SIMULATOR_LIMITS.failureRatePct.max
                        )
                      ),
                    }))
                  }
                />
                <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#6B7280] tabular-nums">
                  <span>%{SIMULATOR_LIMITS.failureRatePct.min}</span>
                  <span>%{SIMULATOR_LIMITS.failureRatePct.max}</span>
                </div>
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-[#22242A] pt-4">
              <span className="font-mono text-[10px] tracking-[0.12em] text-[#6B7280]">
                PRESET: {result.preset.toUpperCase()}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#22242A] bg-[#0D0D0F] px-3 py-1.5 font-mono text-[11px] tracking-[0.1em] text-[#F3F4F6] transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>↺ SIFIRLA</span>
              </button>
            </div>
          </div>

          {/* Right Panel: KPIs + Worker Bars OR HMAC Timeline */}
          <div className="p-5 sm:p-6 lg:col-span-7">
            {/* 4 Mini KPI Boxes (always visible for live feedback) */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-[2px] border border-[#22242A] bg-[#0D0D0F] p-3">
                <div className="font-mono text-[10px] tracking-[0.12em] text-[#6B7280]">
                  THROUGHPUT
                </div>
                <div className="mt-1.5 font-mono text-xl font-semibold text-[#F3F4F6] tabular-nums">
                  {result.estimated.effectiveThroughput}
                  <span className="ml-0.5 text-xs font-normal text-[#6B7280]">
                    /m
                  </span>
                </div>
              </div>

              <div className="rounded-[2px] border border-[#22242A] bg-[#0D0D0F] p-3">
                <div className="font-mono text-[10px] tracking-[0.12em] text-[#6B7280]">
                  CLAIM P95
                </div>
                <div className="mt-1.5 font-mono text-xl font-semibold text-[#FF5500] tabular-nums">
                  {result.estimated.claimMs}
                  <span className="ml-0.5 text-xs font-normal text-[#FF5500]/75">
                    ms
                  </span>
                </div>
              </div>

              <div className="rounded-[2px] border border-[#22242A] bg-[#0D0D0F] p-3">
                <div className="font-mono text-[10px] tracking-[0.12em] text-[#6B7280]">
                  SUCCESS
                </div>
                <div className="mt-1.5 font-mono text-xl font-semibold text-[#F3F4F6] tabular-nums">
                  {result.estimated.successPct.toFixed(2)}
                  <span className="ml-0.5 text-xs font-normal text-[#6B7280]">
                    %
                  </span>
                </div>
              </div>

              <div className="rounded-[2px] border border-[#22242A] bg-[#0D0D0F] p-3">
                <div className="font-mono text-[10px] tracking-[0.12em] text-[#6B7280]">
                  DLQ EST.
                </div>
                <div className="mt-1.5 font-mono text-xl font-semibold text-[#F3F4F6] tabular-nums">
                  {result.estimated.dlqEstimate}
                </div>
              </div>
            </div>

            {activeTab === "simulator" ? (
              /* Active Worker Load Bars */
              <div className="mt-5 rounded-[2px] border border-[#22242A] bg-[#0D0D0F] p-4">
                <div className="mb-3 flex items-center justify-between font-mono text-[10px] tracking-[0.12em]">
                  <span className="text-[#9CA3AF]">
                    AKTİF İŞÇİ YÜK DAĞILIMI
                  </span>
                  <span className="text-[#6B7280] tabular-nums">
                    {result.workers} / {SIMULATOR_LIMITS.workers.max} SLOT
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2">
                  {result.workerLoads.map((load, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 font-mono text-[11px]"
                    >
                      <span className="w-10 shrink-0 text-[#9CA3AF] tabular-nums">
                        W-{String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-[1px] bg-[#1A1C22]">
                        <div
                          className="h-full bg-[#FF5500] transition-[width] duration-200"
                          style={{ width: `${load}%` }}
                        />
                      </div>
                      <span className="w-9 shrink-0 text-right text-[#F3F4F6] tabular-nums">
                        {load}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* HMAC & Webhook Dispatch Live Timeline */
              <div className="mt-5 rounded-[2px] border border-[#22242A] bg-[#0D0D0F] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#22242A] pb-2.5 font-mono text-[10px] tracking-[0.12em]">
                  <span className="inline-flex items-center gap-1.5 text-[#9CA3AF]">
                    <ShieldCheck
                      className="h-3.5 w-3.5 text-[#FF5500]"
                      aria-hidden="true"
                    />
                    HMAC-SHA256 &amp; WEBHOOK YAŞAM DÖNGÜSÜ
                  </span>
                  {lastEngine ? (
                    <span className="text-[#6B7280]">
                      MOTOR:{" "}
                      <span className="text-[#F3F4F6]">
                        {lastEngine === "webcrypto"
                          ? "CRYPTO.SUBTLE"
                          : "JS-FALLBACK"}
                      </span>
                    </span>
                  ) : null}
                </div>

                {dispatchLogs.length === 0 ? (
                  <div className="flex min-h-[156px] flex-col items-center justify-center gap-3 py-6 text-center">
                    <p className="max-w-sm text-xs leading-relaxed text-[#9CA3AF]">
                      Gerçek HMAC-SHA256 imza üretimi ve{" "}
                      <span className="font-mono text-[#F3F4F6]">
                        PENDING → CLAIMED → HMAC_SIGNED → DELIVERED / RETRY /
                        DLQ
                      </span>{" "}
                      akışını gözlemlemek için yukarıdaki{" "}
                      <span className="text-[#FF5500]">Örnek Event Gönder</span>{" "}
                      butonuna tıklayın.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {lastEventId && lastTimestamp && lastSignature ? (
                      <div className="sentinel-scroll overflow-x-auto rounded-[2px] border border-[#22242A] bg-[#111215] px-3 py-2 font-mono text-[10px] text-[#9CA3AF]">
                        <div>
                          <span className="text-[#6B7280]">event:</span>{" "}
                          <span className="text-[#F3F4F6]">{lastEventId}</span>{" "}
                          <span className="text-[#6B7280]">| t:</span>{" "}
                          <span className="text-[#F3F4F6] tabular-nums">
                            {lastTimestamp}
                          </span>
                        </div>
                        <div className="mt-1 whitespace-nowrap">
                          <span className="text-[#6B7280]">
                            X-Sentinel-Signature:
                          </span>{" "}
                          <span className="text-[#FF5500]">
                            t={lastTimestamp},v1={lastSignature}
                          </span>
                        </div>
                      </div>
                    ) : null}

                    <ol className="space-y-2">
                      {dispatchLogs.map((entry) => (
                        <li
                          key={entry.id}
                          className="flex flex-col gap-1 rounded-[2px] border border-[#22242A] bg-[#111215] px-3 py-2 sm:flex-row sm:items-start sm:justify-between"
                        >
                          <div className="flex items-start gap-2.5">
                            <span
                              className={`mt-0.5 shrink-0 rounded-[2px] border px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.08em] ${STATE_BADGE_CLASS[entry.state]}`}
                            >
                              {entry.state}
                            </span>
                            <div>
                              <p className="text-xs text-[#F3F4F6]">
                                {entry.message}
                              </p>
                              {entry.detail ? (
                                <p className="mt-0.5 font-mono text-[10px] text-[#6B7280]">
                                  {entry.detail}
                                </p>
                              ) : null}
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] text-[#6B7280] tabular-nums">
                            +{entry.timeOffsetMs} ms
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom JSON Panel */}
        <div className="border-t border-[#22242A] bg-[#0D0D0F] p-4 sm:p-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.12em]">
            <span className="text-[#9CA3AF]">CANLI SİMÜLASYON ÇIKTISI (JSON)</span>
            <span className="text-[#6B7280]">DETERMİNİSTİK MODEL</span>
          </div>
          <pre className="sentinel-scroll overflow-x-auto rounded-[2px] border border-[#22242A] bg-[#0A0A0B] p-3.5 font-mono text-xs leading-relaxed text-[#D1D5DB] tabular-nums">
            <code>{jsonOutput}</code>
          </pre>
          <p className="mt-3 font-mono text-[11px] text-[#6B7280]">
            Temsili istemci tarafı simülasyon – AS-IS (gerçek üretim yükü veya
            sunucu çağrısı değildir).
          </p>
        </div>
      </CornerFrame>
    </section>
  );
}
