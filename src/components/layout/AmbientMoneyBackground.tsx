export function AmbientMoneyBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle Ambient Brand Glows (efek pantulan tipis) */}
      <div className="absolute -top-24 -left-20 h-72 w-72 rounded-full bg-income/8 blur-3xl dark:bg-income/10" />
      <div className="absolute top-12 -right-24 h-80 w-80 rounded-full bg-brand-blue/8 blur-3xl dark:bg-brand-blue/11" />
      <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-expense/6 blur-3xl dark:bg-expense/8" />

      {/* Abstract Scattered Banknotes & Coins SVG */}
      <svg
        className="h-full w-full opacity-[0.58] dark:opacity-[0.46]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="bill-green" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34D399" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="bill-blue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id="bill-coral" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F87171" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#DC2626" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="coin-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="coin-emerald" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34D399" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="coin-blue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.16" />
          </linearGradient>
        </defs>

        {/* --- FLOATING ABSTRACT BANKNOTES (Uang Kertas) --- */}
        {/* Banknote 1: Top-Left Emerald */}
        <g transform="translate(110 95) rotate(-18)">
          <rect width="196" height="96" rx="16" fill="url(#bill-green)" stroke="#10B981" strokeOpacity="0.45" strokeWidth="1.5" />
          <rect x="12" y="12" width="172" height="72" rx="10" stroke="#10B981" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="5 4" />
          <circle cx="98" cy="48" r="22" stroke="#10B981" strokeOpacity="0.45" strokeWidth="1.5" />
          <text x="98" y="54" textAnchor="middle" fill="#10B981" fillOpacity="0.65" fontSize="18" fontWeight="700" fontFamily="monospace">Rp</text>
          <circle cx="30" cy="30" r="6" fill="#10B981" fillOpacity="0.28" />
          <circle cx="166" cy="66" r="6" fill="#10B981" fillOpacity="0.28" />
        </g>

        {/* Banknote 2: Top-Right Blue */}
        <g transform="translate(1140 85) rotate(14)">
          <rect width="210" height="102" rx="18" fill="url(#bill-blue)" stroke="#3B82F6" strokeOpacity="0.48" strokeWidth="1.5" />
          <rect x="14" y="14" width="182" height="74" rx="10" stroke="#3B82F6" strokeOpacity="0.3" strokeWidth="1" />
          <circle cx="105" cy="51" r="24" stroke="#3B82F6" strokeOpacity="0.45" strokeWidth="1.5" />
          <text x="105" y="57" textAnchor="middle" fill="#3B82F6" fillOpacity="0.68" fontSize="19" fontWeight="700" fontFamily="monospace">Rp</text>
          <path d="M26 76H62M148 26H184" stroke="#3B82F6" strokeOpacity="0.38" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Banknote 3: Center-Left Soft Blue */}
        <g transform="translate(45 480) rotate(22)">
          <rect width="176" height="86" rx="14" fill="url(#bill-blue)" stroke="#3B82F6" strokeOpacity="0.38" strokeWidth="1.5" />
          <circle cx="88" cy="43" r="19" stroke="#3B82F6" strokeOpacity="0.4" strokeWidth="1.5" />
          <text x="88" y="49" textAnchor="middle" fill="#3B82F6" fillOpacity="0.6" fontSize="16" fontWeight="700" fontFamily="monospace">Rp</text>
          <path d="M22 24H52M124 62H154" stroke="#3B82F6" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Banknote 4: Mid-Right Emerald */}
        <g transform="translate(1190 430) rotate(-15)">
          <rect width="188" height="92" rx="16" fill="url(#bill-green)" stroke="#10B981" strokeOpacity="0.42" strokeWidth="1.5" />
          <rect x="12" y="12" width="164" height="68" rx="9" stroke="#10B981" strokeOpacity="0.28" strokeWidth="1" />
          <circle cx="94" cy="46" r="20" stroke="#10B981" strokeOpacity="0.42" strokeWidth="1.5" />
          <text x="94" y="52" textAnchor="middle" fill="#10B981" fillOpacity="0.62" fontSize="17" fontWeight="700" fontFamily="monospace">Rp</text>
        </g>

        {/* Banknote 5: Bottom-Center-Right Coral */}
        <g transform="translate(920 715) rotate(11)">
          <rect width="182" height="88" rx="15" fill="url(#bill-coral)" stroke="#EF4444" strokeOpacity="0.4" strokeWidth="1.5" />
          <rect x="12" y="12" width="158" height="64" rx="9" stroke="#EF4444" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="4 4" />
          <circle cx="91" cy="44" r="19" stroke="#EF4444" strokeOpacity="0.42" strokeWidth="1.5" />
          <text x="91" y="50" textAnchor="middle" fill="#EF4444" fillOpacity="0.6" fontSize="16" fontWeight="700" fontFamily="monospace">Rp</text>
        </g>

        {/* Banknote 6: Bottom-Left Emerald */}
        <g transform="translate(290 745) rotate(-12)">
          <rect width="174" height="84" rx="14" fill="url(#bill-green)" stroke="#10B981" strokeOpacity="0.38" strokeWidth="1.5" />
          <circle cx="87" cy="42" r="18" stroke="#10B981" strokeOpacity="0.38" strokeWidth="1.5" />
          <text x="87" y="48" textAnchor="middle" fill="#10B981" fillOpacity="0.58" fontSize="15" fontWeight="700" fontFamily="monospace">Rp</text>
        </g>

        {/* --- SCATTERED ABSTRACT COINS (Koin) --- */}
        {/* Coin 1: Top-Center Gold */}
        <g transform="translate(520 115)">
          <circle r="34" fill="url(#coin-gold)" stroke="#F59E0B" strokeOpacity="0.55" strokeWidth="2" />
          <circle r="25" stroke="#F59E0B" strokeOpacity="0.38" strokeWidth="1.2" strokeDasharray="4 3" />
          <text y="6" textAnchor="middle" fill="#F59E0B" fillOpacity="0.72" fontSize="18" fontWeight="700" fontFamily="monospace">Rp</text>
        </g>

        {/* Coin 2: Top-Right Small Emerald */}
        <g transform="translate(960 190)">
          <circle r="24" fill="url(#coin-emerald)" stroke="#10B981" strokeOpacity="0.52" strokeWidth="1.8" />
          <circle r="17" stroke="#10B981" strokeOpacity="0.35" strokeWidth="1" />
          <text y="5" textAnchor="middle" fill="#10B981" fillOpacity="0.7" fontSize="13" fontWeight="700" fontFamily="monospace">Rp</text>
        </g>

        {/* Coin 3: Mid-Left Gold */}
        <g transform="translate(260 320)">
          <circle r="28" fill="url(#coin-gold)" stroke="#F59E0B" strokeOpacity="0.5" strokeWidth="1.8" />
          <circle r="20" stroke="#F59E0B" strokeOpacity="0.35" strokeWidth="1" />
          <text y="5" textAnchor="middle" fill="#F59E0B" fillOpacity="0.68" fontSize="14" fontWeight="700" fontFamily="monospace">Rp</text>
        </g>

        {/* Coin 4: Center Blue */}
        <g transform="translate(760 370)">
          <circle r="38" fill="url(#coin-blue)" stroke="#3B82F6" strokeOpacity="0.48" strokeWidth="2" />
          <circle r="29" stroke="#3B82F6" strokeOpacity="0.32" strokeWidth="1.2" strokeDasharray="5 4" />
          <text y="7" textAnchor="middle" fill="#3B82F6" fillOpacity="0.68" fontSize="19" fontWeight="700" fontFamily="monospace">Rp</text>
        </g>

        {/* Coin 5: Lower-Right Gold */}
        <g transform="translate(1295 660)">
          <circle r="32" fill="url(#coin-gold)" stroke="#F59E0B" strokeOpacity="0.5" strokeWidth="2" />
          <circle r="23" stroke="#F59E0B" strokeOpacity="0.34" strokeWidth="1.2" />
          <text y="6" textAnchor="middle" fill="#F59E0B" fillOpacity="0.7" fontSize="16" fontWeight="700" fontFamily="monospace">Rp</text>
        </g>

        {/* Coin 6: Lower-Center Emerald */}
        <g transform="translate(640 760)">
          <circle r="26" fill="url(#coin-emerald)" stroke="#10B981" strokeOpacity="0.48" strokeWidth="1.8" />
          <circle r="18" stroke="#10B981" strokeOpacity="0.32" strokeWidth="1" />
          <text y="5" textAnchor="middle" fill="#10B981" fillOpacity="0.65" fontSize="13" fontWeight="700" fontFamily="monospace">Rp</text>
        </g>

        {/* Coin 7: Tilted Elliptical Coin Accent (Depth) */}
        <g transform="translate(1065 340) rotate(-25)">
          <ellipse rx="26" ry="18" fill="url(#coin-gold)" stroke="#F59E0B" strokeOpacity="0.48" strokeWidth="1.5" />
          <ellipse rx="18" ry="12" stroke="#F59E0B" strokeOpacity="0.32" strokeWidth="1" />
        </g>

        {/* Coin 8: Tilted Elliptical Coin Left-Bottom */}
        <g transform="translate(145 700) rotate(20)">
          <ellipse rx="28" ry="19" fill="url(#coin-blue)" stroke="#3B82F6" strokeOpacity="0.48" strokeWidth="1.5" />
          <ellipse rx="20" ry="13" stroke="#3B82F6" strokeOpacity="0.32" strokeWidth="1" />
        </g>

        {/* Small Sparkle / Micro Coin Dots */}
        <circle cx="385" cy="210" r="8" fill="#10B981" fillOpacity="0.28" />
        <circle cx="840" cy="120" r="6" fill="#3B82F6" fillOpacity="0.32" />
        <circle cx="440" cy="560" r="9" fill="#F59E0B" fillOpacity="0.26" />
        <circle cx="1040" cy="560" r="7" fill="#EF4444" fillOpacity="0.26" />
        <circle cx="880" cy="500" r="5" fill="#10B981" fillOpacity="0.32" />
      </svg>
    </div>
  );
}
