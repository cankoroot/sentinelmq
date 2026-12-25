import { CornerFrame } from "@/components/ui/CornerFrame";

interface AdrRecord {
  id: string;
  title: string;
  context: string;
  decision: string;
  tradeoff: string;
}

const ADR_RECORDS: AdrRecord[] = [
  {
    id: "ADR-001",
    title: "Harici broker yerine PostgreSQL SKIP LOCKED kuyruğu",
    context:
      "Ek RabbitMQ/Kafka işletim maliyeti oluşturmadan ACID garantili teslimat ihtiyacı.",
    decision:
      "Olay ve iş kayıtlarını aynı veritabanı işleminde yazıp işçileri FOR UPDATE SKIP LOCKED ile ölçeklendirdik.",
    tradeoff:
      "Çok yüksek yazma hacminde tablo bakım ve indeks disiplini kritik hale gelir.",
  },
  {
    id: "ADR-002",
    title: "Her aboneye zaman damgalı HMAC-SHA256 imza başlığı",
    context:
      "Webhook uç noktalarında sahte istek ve yeniden oynatma (replay) saldırısı riski.",
    decision:
      "Gönderilen her gövdeyi zaman damgasıyla birlikte aboneye özel sır anahtarıyla imzalıyoruz.",
    tradeoff:
      "Anahtar rotasyonu için çift geçerlilik penceresi yönetilmelidir.",
  },
];

export function AdrSection() {
  return (
    <section
      aria-label="Mimari karar kayıtları"
      className="border-t border-[#22242A] py-12 sm:py-16"
    >
      <p className="font-mono text-[11px] tracking-[0.14em] text-[#FF5500]">
        05 // MİMARİ KARAR KAYITLARI (ADR)
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {ADR_RECORDS.map((adr) => (
          <CornerFrame key={adr.id} className="flex flex-col p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#22242A] pb-3">
              <span className="font-mono text-xs font-semibold tracking-[0.12em] text-[#FF5500]">
                {adr.id}
              </span>
              <span className="rounded-[2px] border border-[#22242A] bg-[#0D0D0F] px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] text-[#9CA3AF]">
                KABUL EDİLDİ
              </span>
            </div>

            <h3 className="mt-4 text-base font-medium leading-snug text-[#F3F4F6]">
              {adr.title}
            </h3>

            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[#6B7280]">
                  BAĞLAM
                </dt>
                <dd className="mt-1 leading-relaxed text-[#9CA3AF]">
                  {adr.context}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[#6B7280]">
                  KARAR
                </dt>
                <dd className="mt-1 leading-relaxed text-[#F3F4F6]">
                  {adr.decision}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] text-[#6B7280]">
                  ÖDÜNLEŞİM
                </dt>
                <dd className="mt-1 leading-relaxed text-[#9CA3AF]">
                  {adr.tradeoff}
                </dd>
              </div>
            </dl>
          </CornerFrame>
        ))}
      </div>
    </section>
  );
}
