import { Check } from "lucide-react";
import { CornerFrame } from "@/components/ui/CornerFrame";

const DECISIONS = [
  "Ayrı bir broker gerektirmeden ACID garantili olay teslimatı",
  "Idempotency key ile yinelenen teslimat koruması",
  "Her uç nokta için zaman damgalı HMAC-SHA256 imza başlığı",
];

const STACK_ITEMS = [
  { name: "Node.js", role: "Runtime" },
  { name: "TypeScript", role: "Strict" },
  { name: "PostgreSQL", role: "Queue / ACID" },
  { name: "Docker", role: "Packaging" },
  { name: "OpenTelemetry", role: "Tracing" },
];

export function TechnicalSummary() {
  return (
    <section
      aria-label="Teknik özet ve teknoloji yığını"
      className="border-t border-[#22242A] py-12 sm:py-16"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left column */}
        <div className="space-y-10 lg:col-span-7">
          <div>
            <p className="font-mono text-[11px] tracking-[0.14em] text-[#FF5500]">
              01 // TEKNİK ÖZET
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
              Harici mesaj kuyruğu işletme yükü olmadan güvenilir webhook
              gönderimi sağlamak amacıyla geliştirilen dağıtım katmanı.
              HMAC-SHA256 imza doğrulaması, üstel geri çekilme ve dead-letter
              inceleme araçları içerir.
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] tracking-[0.14em] text-[#FF5500]">
              02 // MÜHENDİSLİK KARARLARI
            </p>
            <ul className="mt-4 space-y-3 border-t border-[#22242A] pt-4">
              {DECISIONS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#F3F4F6]"
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border border-[#FF5500]/60 bg-[#FF5500]/10 text-[#FF5500]">
                    <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right column: Stack CornerFrame */}
        <div className="lg:col-span-5">
          <CornerFrame className="flex h-full flex-col justify-between p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between border-b border-[#22242A] pb-3">
                <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#F3F4F6]">
                  YIĞIN
                </span>
                <span className="font-mono text-[10px] tracking-[0.12em] text-[#6B7280]">
                  5 BİLEŞEN
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {STACK_ITEMS.map((item) => (
                  <span
                    key={item.name}
                    className="inline-flex items-center rounded-[2px] border border-[#22242A] bg-[#0D0D0F] px-3 py-1.5 font-mono text-xs text-[#F3F4F6]"
                  >
                    {item.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-2 border-t border-[#22242A] pt-4">
              {STACK_ITEMS.map((item) => (
                <div
                  key={`${item.name}-row`}
                  className="flex items-center justify-between font-mono text-[11px]"
                >
                  <span className="text-[#9CA3AF]">{item.name}</span>
                  <span className="text-[#6B7280]">{item.role}</span>
                </div>
              ))}
            </div>
          </CornerFrame>
        </div>
      </div>
    </section>
  );
}
