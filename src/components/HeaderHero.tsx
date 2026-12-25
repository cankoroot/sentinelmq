import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export function HeaderHero() {
  return (
    <header className="border-b border-[#22242A] pb-12 pt-6 sm:pb-16 sm:pt-8">
      {/* Top bar */}
      <nav
        aria-label="Ana gezinme"
        className="mb-14 flex flex-wrap items-center justify-between gap-4 border-b border-[#22242A] pb-4 sm:mb-20"
      >
        <div className="flex items-center gap-3">
          <span className="inline-block h-2 w-2 bg-[#FF5500]" aria-hidden="true" />
          <span className="font-mono text-xs font-medium tracking-[0.14em] text-[#F3F4F6]">
            SENTINELMQ <span className="text-[#6B7280]">{"// v1.0"}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <span className="inline-flex items-center gap-2 rounded-[2px] border border-[#22242A] bg-[#111215] px-2.5 py-1 font-mono text-[11px] tracking-[0.08em] text-[#9CA3AF]">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#FF5500]"
              aria-hidden="true"
            />
            SYSTEM ONLINE
          </span>
          <a
            href="#live-demo"
            className="inline-flex items-center gap-1 font-mono text-[11px] tracking-[0.1em] text-[#F3F4F6] transition-colors hover:text-[#FF5500]"
          >
            CANLI DEMO
            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href="https://github.com/cankoroot/sentinelmq"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-[2px] border border-[#22242A] bg-[#111215] px-3 py-1 font-mono text-[11px] tracking-[0.1em] text-[#F3F4F6] transition-colors hover:border-[#FF5500] hover:text-[#FF5500]"
          >
            GITHUB
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </nav>

      {/* Hero copy */}
      <div className="max-w-3xl">
        <p className="mb-4 font-mono text-[11px] tracking-[0.16em] text-[#FF5500]">
          00 // GÜVENİLİR WEBHOOK DAĞITIM KATMANI
        </p>
        <h1 className="text-4xl font-semibold tracking-[-0.03em] text-[#F3F4F6] sm:text-5xl lg:text-[56px] lg:leading-[1.05]">
          SentinelMQ
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
          Harici mesaj broker&apos;ı gerektirmeden{" "}
          <span className="font-mono text-[0.9em] text-[#F3F4F6]">
            PostgreSQL FOR UPDATE SKIP LOCKED
          </span>{" "}
          çekirdeği üzerinde çalışan; zaman damgalı{" "}
          <span className="font-mono text-[0.9em] text-[#F3F4F6]">
            HMAC-SHA256
          </span>{" "}
          imzalama, üstel geri çekilme ve Dead-Letter Queue özellikli güvenilir
          webhook dağıtım katmanı.
        </p>
      </div>
    </header>
  );
}
