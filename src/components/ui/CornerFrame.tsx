import type { ReactNode } from "react";

interface CornerFrameProps {
  children: ReactNode;
  className?: string;
  active?: boolean;
  as?: "div" | "section" | "article" | "header";
}

export function CornerFrame({
  children,
  className = "",
  active = false,
  as: Tag = "div",
}: CornerFrameProps) {
  const borderClass = active ? "border-[#FF5500]" : "border-[#22242A]";
  const crossColor = active ? "bg-[#FF5500]" : "bg-[#33363E]";

  return (
    <Tag
      className={`relative rounded-[2px] border bg-[#111215] transition-colors duration-150 ${borderClass} ${className}`}
    >
      {/* Top-left crosshair */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[4px] -top-[4px] h-[7px] w-[7px]"
      >
        <span
          className={`absolute left-0 top-[3px] h-px w-[7px] ${crossColor}`}
        />
        <span
          className={`absolute left-[3px] top-0 h-[7px] w-px ${crossColor}`}
        />
      </span>
      {/* Top-right crosshair */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-[4px] -top-[4px] h-[7px] w-[7px]"
      >
        <span
          className={`absolute left-0 top-[3px] h-px w-[7px] ${crossColor}`}
        />
        <span
          className={`absolute left-[3px] top-0 h-[7px] w-px ${crossColor}`}
        />
      </span>
      {/* Bottom-left crosshair */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[4px] -left-[4px] h-[7px] w-[7px]"
      >
        <span
          className={`absolute left-0 top-[3px] h-px w-[7px] ${crossColor}`}
        />
        <span
          className={`absolute left-[3px] top-0 h-[7px] w-px ${crossColor}`}
        />
      </span>
      {/* Bottom-right crosshair */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[4px] -right-[4px] h-[7px] w-[7px]"
      >
        <span
          className={`absolute left-0 top-[3px] h-px w-[7px] ${crossColor}`}
        />
        <span
          className={`absolute left-[3px] top-0 h-[7px] w-px ${crossColor}`}
        />
      </span>
      {children}
    </Tag>
  );
}
