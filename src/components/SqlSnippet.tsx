"use client";

import { useState, useRef, useEffect } from "react";
import { Check, Copy } from "lucide-react";
import { CornerFrame } from "@/components/ui/CornerFrame";

interface SqlToken {
  text: string;
  tone: "keyword" | "ident" | "string" | "number" | "fn" | "punct" | "plain";
}

const SQL_LINES: SqlToken[][] = [
  [
    { text: "WITH", tone: "keyword" },
    { text: " claimed ", tone: "plain" },
    { text: "AS", tone: "keyword" },
    { text: " (", tone: "punct" },
  ],
  [
    { text: "  ", tone: "plain" },
    { text: "SELECT", tone: "keyword" },
    { text: " id ", tone: "ident" },
    { text: "FROM", tone: "keyword" },
    { text: " webhook_deliveries", tone: "ident" },
  ],
  [
    { text: "  ", tone: "plain" },
    { text: "WHERE", tone: "keyword" },
    { text: " status = ", tone: "plain" },
    { text: "'PENDING'", tone: "string" },
    { text: " ", tone: "plain" },
    { text: "AND", tone: "keyword" },
    { text: " next_attempt_at <= ", tone: "plain" },
    { text: "NOW", tone: "fn" },
    { text: "()", tone: "punct" },
  ],
  [
    { text: "  ", tone: "plain" },
    { text: "ORDER BY", tone: "keyword" },
    { text: " next_attempt_at ", tone: "ident" },
    { text: "ASC", tone: "keyword" },
  ],
  [
    { text: "  ", tone: "plain" },
    { text: "LIMIT", tone: "keyword" },
    { text: " ", tone: "plain" },
    { text: "25", tone: "number" },
  ],
  [
    { text: "  ", tone: "plain" },
    { text: "FOR UPDATE SKIP LOCKED", tone: "keyword" },
  ],
  [{ text: ")", tone: "punct" }],
  [
    { text: "UPDATE", tone: "keyword" },
    { text: " webhook_deliveries", tone: "ident" },
  ],
  [
    { text: "SET", tone: "keyword" },
    { text: " status = ", tone: "plain" },
    { text: "'PROCESSING'", tone: "string" },
    { text: ", locked_at = ", tone: "plain" },
    { text: "NOW", tone: "fn" },
    { text: "()", tone: "punct" },
  ],
  [
    { text: "WHERE", tone: "keyword" },
    { text: " id ", tone: "ident" },
    { text: "IN", tone: "keyword" },
    { text: " (", tone: "punct" },
    { text: "SELECT", tone: "keyword" },
    { text: " id ", tone: "ident" },
    { text: "FROM", tone: "keyword" },
    { text: " claimed)", tone: "plain" },
  ],
  [
    { text: "RETURNING", tone: "keyword" },
    { text: " *;", tone: "punct" },
  ],
];

const RAW_SQL = `WITH claimed AS (
  SELECT id FROM webhook_deliveries
  WHERE status = 'PENDING' AND next_attempt_at <= NOW()
  ORDER BY next_attempt_at ASC
  LIMIT 25
  FOR UPDATE SKIP LOCKED
)
UPDATE webhook_deliveries
SET status = 'PROCESSING', locked_at = NOW()
WHERE id IN (SELECT id FROM claimed)
RETURNING *;`;

const TONE_CLASS: Record<SqlToken["tone"], string> = {
  keyword: "text-[#FF5500] font-medium",
  ident: "text-[#F3F4F6]",
  string: "text-[#FDBA74]",
  number: "text-[#E5E7EB]",
  fn: "text-[#93C5FD]",
  punct: "text-[#6B7280]",
  plain: "text-[#D1D5DB]",
};

export function SqlSnippet() {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    let ok = false;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(RAW_SQL);
        ok = true;
      } catch {
        ok = false;
      }
    }

    if (!ok && typeof document !== "undefined") {
      const previousActive =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const textarea = document.createElement("textarea");
      textarea.value = RAW_SQL;
      textarea.setAttribute("readonly", "true");
      textarea.setAttribute("aria-hidden", "true");
      textarea.tabIndex = -1;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      textarea.style.top = "0";
      textarea.style.opacity = "0";
      try {
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      } finally {
        if (textarea.parentNode) {
          textarea.parentNode.removeChild(textarea);
        }
        previousActive?.focus();
      }
    }

    if (!isMountedRef.current) return;

    setCopyStatus(ok ? "copied" : "failed");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (isMountedRef.current) {
        setCopyStatus("idle");
      }
    }, 1800);
  };

  return (
    <section
      aria-label="Kilitlenmeyen işçi tüketimi SQL örneği"
      className="border-t border-[#22242A] py-12 sm:py-16"
    >
      <div className="mb-6 max-w-3xl">
        <p className="font-mono text-[11px] tracking-[0.14em] text-[#FF5500]">
          03 // MİMARİ NOTLAR
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#F3F4F6] sm:text-3xl">
          Kilitlenmeyen İşçi Tüketimi
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
          Birden fazla Node.js işçisi aynı{" "}
          <code className="rounded-[2px] border border-[#22242A] bg-[#141518] px-1.5 py-0.5 font-mono text-[0.85em] text-[#FF5500]">
            webhook_deliveries
          </code>{" "}
          tablosundan paralel olarak satır çekmek için PostgreSQL{" "}
          <code className="rounded-[2px] border border-[#22242A] bg-[#141518] px-1.5 py-0.5 font-mono text-[0.85em] text-[#FF5500]">
            FOR UPDATE SKIP LOCKED
          </code>{" "}
          mekanizmasını kullanır.
        </p>
      </div>

      <CornerFrame className="overflow-hidden bg-[#0D0D0F]">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#22242A] bg-[#111215] px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] text-[#9CA3AF]">
            <span className="h-1.5 w-1.5 bg-[#FF5500]" aria-hidden="true" />
            <span>queries/claim_batch.sql</span>
            <span className="text-[#6B7280]">· 11 SATIR · POSTGRESQL</span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-mono text-[11px] tracking-[0.1em] transition-colors ${
              copyStatus === "copied"
                ? "border-[#FF5500] bg-[#FF5500]/10 text-[#FF5500]"
                : copyStatus === "failed"
                  ? "border-[#EF4444]/70 bg-[#EF4444]/10 text-[#F87171]"
                  : "border-[#22242A] bg-[#0D0D0F] text-[#F3F4F6] hover:border-[#FF5500] hover:text-[#FF5500]"
            }`}
          >
            {copyStatus === "copied" ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>KOPYALANDI ✓</span>
              </>
            ) : copyStatus === "failed" ? (
              <span>KOPYALANAMADI</span>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>KOPYALA</span>
              </>
            )}
          </button>
        </div>

        {/* Code block */}
        <div className="sentinel-scroll overflow-x-auto bg-[#0D0D0F] p-4 sm:p-5">
          <pre className="font-mono text-xs leading-6 sm:text-[13px]">
            <code>
              {SQL_LINES.map((tokens, lineIdx) => (
                <div key={lineIdx} className="flex min-w-max">
                  <span
                    aria-hidden="true"
                    className="mr-5 w-5 shrink-0 select-none text-right text-[#4B505C] tabular-nums"
                  >
                    {lineIdx + 1}
                  </span>
                  <span>
                    {tokens.map((tok, tokIdx) => (
                      <span key={tokIdx} className={TONE_CLASS[tok.tone]}>
                        {tok.text}
                      </span>
                    ))}
                  </span>
                </div>
              ))}
            </code>
          </pre>
        </div>
      </CornerFrame>
    </section>
  );
}
