interface FallbackBackdropProps {
  isLit: boolean;
  isSunrise: boolean;
}

export function FallbackBackdrop({ isLit, isSunrise }: FallbackBackdropProps) {
  const skyBg = isSunrise
    ? 'bg-gradient-to-b from-[#9dc8ee] via-[#f0b475] to-[#284222]'
    : 'bg-gradient-to-b from-[#071022] via-[#0c1b36] to-[#121e16]';

  const windowGlowClass = isLit
    ? 'bg-[#ffcf73] shadow-[0_0_24px_rgba(255,204,92,0.7)]'
    : 'bg-[#121722]';

  return (
    <div
      className={`relative h-full w-full overflow-hidden transition-colors duration-700 ${skyBg}`}
      aria-hidden="true"
    >
      {/* Subtle Sun or Moon Orb */}
      {isSunrise ? (
        <div className="absolute right-[18%] top-[22%] h-28 w-28 rounded-full bg-[#ffd46b] opacity-85 shadow-[0_0_80px_rgba(255,212,107,0.7)]" />
      ) : (
        <div className="absolute left-[22%] top-[18%] h-14 w-14 rounded-full bg-[#b7cdf2]/30" />
      )}

      {/* Minimal SVG silhouette of the two-storey Nigerian home with yellow pillar */}
      <svg
        viewBox="0 0 800 500"
        className="pointer-events-none absolute bottom-[14%] right-[-4%] h-[56%] w-auto opacity-95 lg:right-[4%] lg:h-[72%]"
      >
        {/* Compound ground */}
        <rect x="40" y="405" width="720" height="45" fill="#1e351c" />
        {/* Main two-storey house */}
        <rect x="180" y="130" width="330" height="275" fill="#dfd5c3" />
        {/* Right wing */}
        <rect x="510" y="255" width="150" height="150" fill="#d8cebc" />
        {/* Flat black roof slabs */}
        <rect x="165" y="114" width="360" height="20" fill="#17191e" />
        <rect x="505" y="240" width="168" height="18" fill="#17191e" />
        {/* Tall yellow pillar */}
        <rect x="462" y="132" width="24" height="273" fill="#FFD60A" />
        {/* Balcony rail */}
        <rect x="295" y="252" width="168" height="10" fill="#17191e" />
        <rect x="295" y="214" width="168" height="38" fill="#b7d5eb" fillOpacity="0.35" stroke="#17191e" strokeWidth="3" />
        {/* Front brown door */}
        <rect x="360" y="305" width="54" height="100" fill="#522f1c" stroke="#14161a" strokeWidth="4" />
        {/* Windows */}
        <rect x="210" y="300" width="96" height="72" className={windowGlowClass} stroke="#14161a" strokeWidth="5" />
        <rect x="210" y="165" width="70" height="80" className={windowGlowClass} stroke="#14161a" strokeWidth="5" />
        <rect x="320" y="160" width="120" height="85" className={windowGlowClass} stroke="#14161a" strokeWidth="5" />
        <rect x="545" y="295" width="82" height="74" className={windowGlowClass} stroke="#14161a" strokeWidth="5" />
        {/* Silver Power Tank beside wing */}
        <rect x="678" y="342" width="44" height="63" rx="4" fill="#cfd5dd" stroke="#1f2329" strokeWidth="2" />
        <circle cx="700" cy="382" r="9" fill="#FFD60A" />
        {/* Solar flood light on left pole */}
        <rect x="92" y="190" width="7" height="215" fill="#23272e" />
        <rect x="74" y="182" width="42" height="10" fill="#162d4f" stroke="#cfd6df" strokeWidth="2" />
        {/* Compound wall & gate */}
        <rect x="60" y="355" width="220" height="52" fill="#d3c9b7" />
        <rect x="490" y="355" width="220" height="52" fill="#d3c9b7" />
        <rect x="280" y="348" width="210" height="58" fill="none" stroke="#14161a" strokeWidth="4" />
        <circle cx="280" cy="336" r="8" className={isLit ? 'fill-[#ffcf73]' : 'fill-[#283142]'} />
        <circle cx="490" cy="336" r="8" className={isLit ? 'fill-[#ffcf73]' : 'fill-[#283142]'} />
      </svg>
    </div>
  );
}
