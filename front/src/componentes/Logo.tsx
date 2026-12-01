// Logo do Império da Brasa, o mesmo desenho do layout feito no Figma:
// a chama com o coração claro e o nome ao lado.
const CHAMA = 'M49 5c3 17 18 23 23 38 7 21-4 39-24 45C27 87 14 74 16 55c1-14 11-23 22-35-1 13 3 21 10 27 7-11 8-26 1-42Z';
const RECORTE = 'M47 44c2 10 12 14 11 24-1 8-7 14-15 14-9-1-15-7-14-16 1-8 8-13 14-21-1 8 2 12 6 15 3-5 2-11-2-16Z';
const CORACAO = 'M44 60c1 5 6 7 6 12 0 5-4 8-8 8s-7-4-6-8c0-4 4-7 7-11 0 4 1 6 3 7 1-3 0-5-2-8Z';

// Só a chama do logo, sem o nome.
export function Emblema({ className = '' }: { className?: string }) {
  return (
    <svg className={`logo ${className}`} viewBox="12 2 64 90" aria-hidden="true">
      <g className="logo-emblema">
        <path className="logo-chama" d={CHAMA} />
        <path className="logo-recorte" d={RECORTE} />
        <path className="logo-coracao" d={CORACAO} />
      </g>
    </svg>
  );
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg className={`logo ${className}`} viewBox="0 0 420 96" role="img" aria-label="Império da Brasa">
      <title>Império da Brasa</title>
      <g className="logo-emblema">
        <path
          className="logo-chama"
          d={CHAMA}
        />
        <path
          className="logo-recorte"
          d={RECORTE}
        />
        <path
          className="logo-coracao"
          d={CORACAO}
        />
      </g>
      <g className="logo-nome">
        <text className="logo-palavra" x="103" y="49">
          IMPÉRIO
        </text>
        <text className="logo-sub" x="106" y="70">
          DA BRASA
        </text>
      </g>
    </svg>
  );
}

export function Marca({ pequena = false }: { pequena?: boolean }) {
  return <Logo className={pequena ? 'logo-topo' : 'logo-grande'} />;
}
