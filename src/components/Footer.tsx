export function Footer() {
  return (
    <footer className="border-t border-[#22242A] pb-10 pt-16 sm:pt-20">
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-sm font-medium tracking-[0.16em] text-[#9CA3AF] sm:text-base">
          SentinelMQ
        </span>
        <a
          href="https://cankoroot.dev"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 text-5xl font-semibold tracking-[-0.04em] text-[#F3F4F6] transition-colors hover:text-[#FF5500] sm:text-6xl md:text-7xl"
        >
          cankoroot
        </a>
      </div>

      <div className="mt-14 flex flex-col items-center justify-between gap-2 border-t border-[#22242A] pt-5 font-mono text-[11px] tracking-[0.08em] text-[#6B7280] sm:flex-row">
        <span>© 2026 CANKOROOT // SENTINELMQ v1.0</span>
        <span>POSTGRESQL SKIP LOCKED · HMAC-SHA256 · AS-IS DEMO</span>
      </div>
    </footer>
  );
}
