import { CornerFrame } from "@/components/ui/CornerFrame";

interface MetricItem {
  value: string;
  label: string;
  accent?: boolean;
  meta: string;
}

const METRICS: MetricItem[] = [
  {
    value: "99.94%",
    label: "BAŞARILI TESLİMAT",
    accent: true,
    meta: "30 GÜNLÜK SLO HEDEFİ",
  },
  {
    value: "14 ms",
    label: "İŞÇİ GECİKMESİ",
    meta: "CLAIM P95 // SKIP LOCKED",
  },
  {
    value: "1.8M",
    label: "AYLIK MESAJ",
    meta: "ORTALAMA OLAY HACMİ",
  },
];

export function MetricsStrip() {
  return (
    <section
      aria-label="Temel sistem metrikleri"
      className="py-10 sm:py-12"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {METRICS.map((item) => (
          <CornerFrame
            key={item.label}
            className="flex flex-col justify-between p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#6B7280]">
                {item.meta}
              </span>
              {item.accent ? (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 bg-[#FF5500]"
                />
              ) : null}
            </div>

            <div className="mt-5">
              <div className="font-mono text-3xl font-semibold tracking-tight text-[#F3F4F6] tabular-nums sm:text-4xl">
                {item.value}
              </div>
              <div
                className={`mt-2 font-mono text-[11px] font-medium tracking-[0.14em] ${
                  item.accent ? "text-[#FF5500]" : "text-[#9CA3AF]"
                }`}
              >
                {item.label}
              </div>
            </div>
          </CornerFrame>
        ))}
      </div>
    </section>
  );
}
