"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Background,
  BackgroundVariant,
  Handle,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type NodeProps,
  type NodeTypes,
} from "@xyflow/react";
import { Maximize2, Minus, Plus } from "lucide-react";
import {
  ARCHITECTURE_EDGES,
  ARCHITECTURE_NODES,
  DEFAULT_NODE_ID,
  type ArchitectureNode,
  type ArchitectureNodeData,
} from "@/data/architecture";
import { CornerFrame } from "@/components/ui/CornerFrame";

interface CustomNodeDataWithUi extends ArchitectureNodeData {
  isActive?: boolean;
}

function SentinelFlowNode({ data }: NodeProps<ArchitectureNode>) {
  const nodeData = data as CustomNodeDataWithUi;
  const isActive = Boolean(nodeData.isActive);

  return (
    <div
      className={`relative w-[192px] cursor-pointer rounded-[2px] border bg-[#111215] px-3.5 py-3 transition-colors duration-150 ${
        isActive
          ? "border-[#FF5500]"
          : "border-[#22242A] hover:border-[#4B505C]"
      }`}
    >
      {/* Active left orange rail */}
      {isActive ? (
        <span
          aria-hidden="true"
          className="absolute bottom-0 left-0 top-0 w-[3px] bg-[#FF5500]"
        />
      ) : null}

      {/* Minimal corner crosshairs */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-[3px] -top-[3px] h-[5px] w-[5px] border-r border-t ${
          isActive ? "border-[#FF5500]" : "border-[#33363E]"
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[3px] -left-[3px] h-[5px] w-[5px] border-b border-l ${
          isActive ? "border-[#FF5500]" : "border-[#33363E]"
        }`}
      />

      <Handle
        type="target"
        position={Position.Left}
        className={isActive ? "handle-active" : ""}
      />

      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[9px] tracking-[0.12em] text-[#6B7280]">
          {nodeData.tag}
        </span>
        <span
          className={`h-1.5 w-1.5 shrink-0 ${
            isActive ? "bg-[#FF5500]" : "bg-[#33363E]"
          }`}
          aria-hidden="true"
        />
      </div>

      <div className="mt-2 font-mono text-sm font-semibold tracking-[0.04em] text-[#F3F4F6]">
        {nodeData.title}
      </div>

      <div className="mt-1 flex items-center justify-between gap-2 font-mono text-[10px]">
        <span className="truncate text-[#9CA3AF]">{nodeData.sublabel}</span>
        <span className={isActive ? "text-[#FF5500]" : "text-[#6B7280]"}>
          {nodeData.statusTag}
        </span>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className={isActive ? "handle-active" : ""}
      />
    </div>
  );
}

// Defined strictly at module scope to prevent React Flow re-registration warning
const nodeTypes: NodeTypes = {
  sentinelNode: SentinelFlowNode,
};

function FlowViewportControls() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  return (
    <div
      className="pointer-events-auto absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-[2px] border border-[#22242A] bg-[#111215]/95 p-1"
      role="toolbar"
      aria-label="Diyagram yakınlaştırma kontrolleri"
    >
      <button
        type="button"
        onClick={() => zoomIn({ duration: 180 })}
        aria-label="Yakınlaştır"
        title="Yakınlaştır"
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] text-[#9CA3AF] transition-colors hover:bg-[#1A1C22] hover:text-[#FF5500]"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => zoomOut({ duration: 180 })}
        aria-label="Uzaklaştır"
        title="Uzaklaştır"
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] text-[#9CA3AF] transition-colors hover:bg-[#1A1C22] hover:text-[#FF5500]"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span className="h-4 w-px bg-[#22242A]" aria-hidden="true" />
      <button
        type="button"
        onClick={() => fitView({ padding: 0.2, duration: 220 })}
        aria-label="Görünüme sığdır"
        title="Görünüme sığdır"
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] text-[#9CA3AF] transition-colors hover:bg-[#1A1C22] hover:text-[#FF5500]"
      >
        <Maximize2 className="h-3 w-3" aria-hidden="true" />
      </button>
    </div>
  );
}

interface InnerFlowProps {
  activeNodeId: string;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

function InnerArchitectureFlow({
  activeNodeId,
  onSelect,
  onHover,
}: InnerFlowProps) {
  const nodes = useMemo<ArchitectureNode[]>(
    () =>
      ARCHITECTURE_NODES.map((node) => ({
        ...node,
        selected: node.id === activeNodeId,
        data: {
          ...node.data,
          isActive: node.id === activeNodeId,
        },
      })),
    [activeNodeId]
  );

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: ArchitectureNode) => {
      onSelect(node.id);
    },
    [onSelect]
  );

  const handleNodeMouseEnter = useCallback(
    (_: React.MouseEvent, node: ArchitectureNode) => {
      onHover(node.id);
    },
    [onHover]
  );

  const handleNodeMouseLeave = useCallback(() => {
    onHover(null);
  }, [onHover]);

  return (
    <div className="relative h-[380px] w-full sm:h-[420px]">
      <ReactFlow
        className="sentinel-flow"
        nodes={nodes}
        edges={ARCHITECTURE_EDGES}
        nodeTypes={nodeTypes}
        onNodeClick={handleNodeClick}
        onNodeMouseEnter={handleNodeMouseEnter}
        onNodeMouseLeave={handleNodeMouseLeave}
        fitView
        fitViewOptions={{ padding: 0.22 }}
        minZoom={0.45}
        maxZoom={1.75}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={true}
        preventScrolling={false}
        zoomOnDoubleClick={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#1E2028"
        />
        <FlowViewportControls />
      </ReactFlow>
    </div>
  );
}

export function ArchitectureDiagram() {
  const [isMounted, setIsMounted] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(DEFAULT_NODE_ID);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setIsMounted(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const activeNodeId = hoveredId ?? selectedId;
  const activeNode =
    ARCHITECTURE_NODES.find((node) => node.id === activeNodeId) ??
    ARCHITECTURE_NODES[0];

  return (
    <section
      aria-label="Etkileşimli mimari diyagramı"
      className="border-t border-[#22242A] py-12 sm:py-16"
    >
      {/* Header row */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#FF5500]">
            MÜHENDİSLİK LAB // ETKİLEŞİMLİ MİMARİ
          </p>
          <p className="mt-1.5 text-sm text-[#9CA3AF]">
            Katman ayrıntılarını görmek için düğümlerin üzerine gelin veya
            tıklayın.
          </p>
        </div>
        <p className="font-mono text-[10px] tracking-[0.12em] text-[#6B7280]">
          YAKINLAŞTIRMAK VEYA KAYDIRMAK İÇİN DÜĞÜM ALANINI KULLANIN
        </p>
      </div>

      {/* Main diagram frame */}
      <CornerFrame className="overflow-hidden bg-[#0D0D0F]">
        {isMounted ? (
          <ReactFlowProvider>
            <InnerArchitectureFlow
              activeNodeId={activeNodeId}
              onSelect={setSelectedId}
              onHover={setHoveredId}
            />
          </ReactFlowProvider>
        ) : (
          <div
            aria-label="Mimari diyagram yükleniyor"
            className="flex h-[380px] w-full items-center justify-center bg-[#0D0D0F] sm:h-[420px]"
          >
            <div className="flex flex-col items-center gap-3">
              <div className="h-2 w-2 animate-pulse bg-[#FF5500]" />
              <span className="font-mono text-[11px] tracking-[0.14em] text-[#6B7280]">
                MİMARİ TOPOLOJİ HAZIRLANIYOR...
              </span>
            </div>
          </div>
        )}

        {/* Quick node selector strip for keyboard/mobile accessibility */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#22242A] bg-[#111215] px-4 py-2.5">
          {ARCHITECTURE_NODES.map((node) => {
            const active = node.id === activeNodeId;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedId(node.id)}
                onMouseEnter={() => setHoveredId(node.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] transition-colors ${
                  active
                    ? "border-[#FF5500] bg-[#FF5500]/10 text-[#FF5500]"
                    : "border-[#22242A] bg-[#0D0D0F] text-[#9CA3AF] hover:border-[#4B505C] hover:text-[#F3F4F6]"
                }`}
              >
                {node.data.nodeId} {node.data.title}
              </button>
            );
          })}
        </div>

        {/* 3-column Node Detail Strip */}
        <div className="grid grid-cols-1 divide-y divide-[#22242A] border-t border-[#22242A] bg-[#111215] md:grid-cols-12 md:divide-x md:divide-y-0">
          <div className="p-4 sm:p-5 md:col-span-3">
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#6B7280]">
              PROTOKOL
            </div>
            <div className="mt-1.5 font-mono text-xs font-medium text-[#FF5500] sm:text-[13px]">
              {activeNode.data.protocol}
            </div>
          </div>

          <div className="p-4 sm:p-5 md:col-span-6">
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#9CA3AF]">
              {activeNode.data.nodeId} {"//"} {activeNode.data.title} — SORUMLULUK
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[#F3F4F6]">
              {activeNode.data.responsibility}
            </p>
          </div>

          <div className="p-4 sm:p-5 md:col-span-3">
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#6B7280]">
              TELEMETRİ / SLO
            </div>
            <div className="mt-1.5 font-mono text-xs font-medium text-[#F3F4F6] tabular-nums sm:text-[13px]">
              {activeNode.data.telemetry}
            </div>
          </div>
        </div>
      </CornerFrame>
    </section>
  );
}
