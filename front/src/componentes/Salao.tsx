// Ilustração do salão (SVG feito à mão): mesas postas, velas, lustres e a churrasqueira ao fundo.
// As animações (velas, lustres e fogo) estão no index.css, nas classes "salao-*".

type Mesa = { x: number; y: number; rx: number };

const MESAS: Mesa[] = [
  { x: 230, y: 430, rx: 140 },
  { x: 600, y: 458, rx: 175 },
  { x: 970, y: 430, rx: 140 },
];

const LUSTRES = [300, 600, 900];
const JANELAS = [70, 250, 830, 1010];
const CHAMAS_FOGO = [508, 548, 588, 628, 668];

function Vela({ x, y, atraso }: { x: number; y: number; atraso: number }) {
  return (
    <g>
      <circle cx={x} cy={y - 26} r="22" fill="url(#brilhoVela)" className="salao-brilho" style={{ animationDelay: `${atraso}s` }} />
      <rect x={x - 3} y={y - 18} width="6" height="18" rx="2" fill="#f4efe6" />
      <path
        className="salao-vela"
        style={{ animationDelay: `${atraso}s` }}
        d={`M${x} ${y - 18} c-4 -5 -3 -11 0 -16 c3 5 4 11 0 16z`}
        fill="#f6c453"
      />
    </g>
  );
}

function Taca({ x, y }: { x: number; y: number }) {
  return (
    <g stroke="#d4b06a" strokeWidth="1.4" fill="none" opacity="0.9">
      <path d={`M${x - 6} ${y - 30} q6 14 12 0`} />
      <path d={`M${x} ${y - 22} v18 M${x - 5} ${y - 4} h10`} />
      <path d={`M${x - 4} ${y - 26} q4 6 8 0`} fill="#7a1f2b" stroke="none" />
    </g>
  );
}

function MesaPosta({ x, y, rx }: Mesa) {
  const ry = rx * 0.27;
  return (
    <g>
      <ellipse cx={x} cy={y + 86} rx={rx * 1.05} ry="12" fill="#000" opacity="0.45" />
      {/* cadeiras atrás da mesa */}
      <rect x={x - rx * 0.62} y={y - ry - 52} width="46" height="64" rx="14" fill="#1a2420" stroke="#2c3631" />
      <rect x={x + rx * 0.62 - 46} y={y - ry - 52} width="46" height="64" rx="14" fill="#1a2420" stroke="#2c3631" />
      {/* toalha */}
      <path d={`M${x - rx} ${y} Q${x - rx} ${y + 78} ${x - rx + 14} ${y + 82} L${x + rx - 14} ${y + 82} Q${x + rx} ${y + 78} ${x + rx} ${y} Z`} fill="url(#toalha)" />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#f4efe6" />
      <ellipse cx={x} cy={y} rx={rx - 4} ry={ry - 3} fill="none" stroke="#d4b06a" strokeOpacity="0.5" />
      {/* pratos */}
      <ellipse cx={x - rx * 0.5} cy={y + 4} rx="22" ry="7" fill="#ffffff" stroke="#d8cfbf" />
      <ellipse cx={x + rx * 0.5} cy={y + 4} rx="22" ry="7" fill="#ffffff" stroke="#d8cfbf" />
      <Taca x={x - rx * 0.28} y={y} />
      <Taca x={x + rx * 0.28} y={y} />
      <Vela x={x} y={y - 2} atraso={(x % 7) * 0.13} />
    </g>
  );
}

export function Salao() {
  return (
    <figure className="salao">
      <svg viewBox="0 0 1200 560" role="img" aria-label="Ilustração do salão do Império da Brasa: mesas postas à luz de velas, lustres dourados e a churrasqueira acesa ao fundo">
        <defs>
          <linearGradient id="parede" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#101614" />
            <stop offset="1" stopColor="#172019" />
          </linearGradient>
          <linearGradient id="piso" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1b1410" />
            <stop offset="1" stopColor="#0c0907" />
          </linearGradient>
          <linearGradient id="toalha" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ebe4d6" />
            <stop offset="1" stopColor="#b9b0a0" />
          </linearGradient>
          <radialGradient id="brilhoLustre">
            <stop offset="0" stopColor="#f6dfa6" stopOpacity="0.55" />
            <stop offset="1" stopColor="#f6dfa6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="brilhoVela">
            <stop offset="0" stopColor="#f6c453" stopOpacity="0.6" />
            <stop offset="1" stopColor="#f6c453" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="brilhoFogo">
            <stop offset="0" stopColor="#e8622a" stopOpacity="0.7" />
            <stop offset="1" stopColor="#e8622a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fogo" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#e8622a" />
            <stop offset="0.6" stopColor="#f6a640" />
            <stop offset="1" stopColor="#f6dfa6" />
          </linearGradient>
        </defs>

        <rect width="1200" height="330" fill="url(#parede)" />
        <rect y="330" width="1200" height="230" fill="url(#piso)" />
        {/* tábuas do piso em perspectiva */}
        <g stroke="#2a1f18" strokeWidth="1">
          {[-600, -360, -120, 120, 360, 600].map((d) => (
            <line key={d} x1={600 + d * 0.35} y1="330" x2={600 + d * 1.6} y2="560" />
          ))}
        </g>

        {/* janelas em arco */}
        {JANELAS.map((x) => (
          <g key={x}>
            <path d={`M${x} 290 V140 a60 60 0 0 1 120 0 V290 Z`} fill="#0c1714" stroke="#d4b06a" strokeOpacity="0.45" strokeWidth="2" />
            <path d={`M${x + 60} 80 V290 M${x} 190 H${x + 120}`} stroke="#d4b06a" strokeOpacity="0.25" />
            <circle cx={x + 30} cy="120" r="1.4" fill="#f6dfa6" opacity="0.7" />
            <circle cx={x + 92} cy="160" r="1" fill="#f6dfa6" opacity="0.6" />
          </g>
        ))}

        {/* churrasqueira acesa ao fundo */}
        <ellipse cx="600" cy="250" rx="260" ry="120" fill="url(#brilhoFogo)" className="salao-fogo-brilho" />
        <rect x="470" y="180" width="260" height="150" rx="10" fill="#1d1510" stroke="#d4b06a" strokeOpacity="0.6" strokeWidth="2" />
        <rect x="490" y="200" width="220" height="100" rx="6" fill="#120b07" />
        <g>
          {CHAMAS_FOGO.map((x, i) => (
            <path
              key={x}
              className="salao-chama"
              style={{ animationDelay: `${i * 0.13}s` }}
              d={`M${x} 300 c-14 -18 -10 -40 12 -62 c-2 18 14 22 12 40 c6 -6 8 -12 6 -20 c12 16 8 34 -6 42 z`}
              fill="url(#fogo)"
            />
          ))}
        </g>
        {/* brasas no fundo da churrasqueira */}
        <g>
          {[500, 522, 546, 570, 596, 620, 646, 670, 696].map((x, i) => (
            <ellipse key={x} cx={x} cy={296 - (i % 2) * 3} rx="11" ry="5" fill={i % 3 ? '#e8622a' : '#f6a640'} className="salao-brilho" style={{ animationDelay: `${i * 0.21}s` }} />
          ))}
        </g>
        <line x1="490" y1="232" x2="710" y2="232" stroke="#3a2a1c" strokeWidth="3" />
        <text x="600" y="168" textAnchor="middle" fill="#d4b06a" fontSize="13" letterSpacing="6" fontFamily="Manrope, sans-serif" opacity="0.85">
          CHURRASQUEIRA
        </text>

        {/* lustres */}
        {LUSTRES.map((x, i) => (
          <g key={x}>
            <circle cx={x} cy="96" r="110" fill="url(#brilhoLustre)" className="salao-brilho" style={{ animationDelay: `${i * 0.7}s` }} />
            <line x1={x} y1="0" x2={x} y2="70" stroke="#d4b06a" strokeOpacity="0.7" />
            <path d={`M${x - 34} 100 L${x - 16} 70 H${x + 16} L${x + 34} 100 Z`} fill="#d4b06a" />
            <ellipse cx={x} cy="100" rx="34" ry="5" fill="#f6dfa6" />
          </g>
        ))}

        {MESAS.map((m) => (
          <MesaPosta key={m.x} {...m} />
        ))}

        <rect x="1" y="1" width="1198" height="558" rx="22" fill="none" stroke="#d4b06a" strokeOpacity="0.35" strokeWidth="2" />
      </svg>
      <figcaption>Nosso salão: mesas postas à luz de velas, com a churrasqueira acesa ao fundo.</figcaption>
    </figure>
  );
}
