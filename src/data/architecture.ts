import type { Edge, Node } from "@xyflow/react";

export interface ArchitectureNodeData extends Record<string, unknown> {
  nodeId: string;
  tag: string;
  title: string;
  sublabel: string;
  protocol: string;
  responsibility: string;
  telemetry: string;
  statusTag: string;
}

export type ArchitectureNode = Node<ArchitectureNodeData, "sentinelNode">;

export const DEFAULT_NODE_ID = "event-api";

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: "event-api",
    type: "sentinelNode",
    position: { x: 24, y: 128 },
    data: {
      nodeId: "01",
      tag: "01 // REST / IDEMP.",
      title: "EVENT API",
      sublabel: "Alım ve doğrulama",
      protocol: "HTTP/2 + Idempotency-Key",
      responsibility:
        "Gelen olayları şema doğrulamasından geçirir, idempotency anahtarıyla yinelenen kayıtları eler ve aynı işlem içinde kuyruğa yazar.",
      telemetry: "99.98% kabul · 6 ms p95",
      statusTag: "INGRESS",
    },
  },
  {
    id: "skip-locked",
    type: "sentinelNode",
    position: { x: 268, y: 128 },
    data: {
      nodeId: "02",
      tag: "02 // POSTGRESQL ACID",
      title: "SKIP LOCKED",
      sublabel: "Kilit çatışmasız kuyruk",
      protocol: "PostgreSQL 16 + SQL CTE",
      responsibility:
        "Birden çok Node.js işçisinin aynı tablodan satır beklemeden paralel görev almasını sağlayan FOR UPDATE SKIP LOCKED çekirdeği.",
      telemetry: "14 ms claim p95 · 0 deadlock",
      statusTag: "QUEUE",
    },
  },
  {
    id: "hmac-signer",
    type: "sentinelNode",
    position: { x: 526, y: 42 },
    data: {
      nodeId: "03",
      tag: "03 // HMAC-SHA256",
      title: "HMAC SIGNER",
      sublabel: "Kriptografik başlık",
      protocol: "SHA-256 + Unix Timestamp",
      responsibility:
        "Her abone için özel sır anahtarıyla zaman damgalı X-Sentinel-Signature başlığı üretir; yeniden oynatma saldırılarını engeller.",
      telemetry: "< 1 ms imza · v1 şema",
      statusTag: "SECURITY",
    },
  },
  {
    id: "retry-dlq",
    type: "sentinelNode",
    position: { x: 526, y: 214 },
    data: {
      nodeId: "04",
      tag: "04 // EXP. BACKOFF",
      title: "RETRY / DLQ",
      sublabel: "Dayanıklılık ve karantina",
      protocol: "Exponential Backoff + Jitter",
      responsibility:
        "Başarısız denemeleri artan bekleme süreleriyle yeniden planlar; üst limite ulaşan teslimatları incelenmek üzere DLQ tablosuna taşır.",
      telemetry: "max 5 deneme · 0.36% DLQ",
      statusTag: "RESILIENCE",
    },
  },
  {
    id: "subscriber",
    type: "sentinelNode",
    position: { x: 780, y: 128 },
    data: {
      nodeId: "05",
      tag: "05 // HTTPS POST",
      title: "SUBSCRIBER",
      sublabel: "Abone uç noktası",
      protocol: "TLS 1.3 Webhook POST",
      responsibility:
        "İmzalı JSON yükünü müşteri sunucusuna iletir, HTTP 2xx yanıtını doğrular ve teslimat durumunu denetim günlüğüne işler.",
      telemetry: "99.94% ok · 1.8M / ay",
      statusTag: "EGRESS",
    },
  },
];

export const ARCHITECTURE_EDGES: Edge[] = [
  {
    id: "e-api-queue",
    source: "event-api",
    target: "skip-locked",
    animated: true,
    className: "sentinel-edge-animated",
    style: { stroke: "#FF5500", strokeWidth: 1.5 },
  },
  {
    id: "e-queue-hmac",
    source: "skip-locked",
    target: "hmac-signer",
    animated: true,
    className: "sentinel-edge-animated",
    style: { stroke: "#FF5500", strokeWidth: 1.5 },
  },
  {
    id: "e-queue-retry",
    source: "skip-locked",
    target: "retry-dlq",
    animated: false,
    style: { stroke: "#4B505C", strokeWidth: 1.25, strokeDasharray: "4 4" },
  },
  {
    id: "e-hmac-sub",
    source: "hmac-signer",
    target: "subscriber",
    animated: true,
    className: "sentinel-edge-animated",
    style: { stroke: "#FF5500", strokeWidth: 1.5 },
  },
  {
    id: "e-retry-sub",
    source: "retry-dlq",
    target: "subscriber",
    animated: false,
    style: { stroke: "#4B505C", strokeWidth: 1.25, strokeDasharray: "4 4" },
  },
];
