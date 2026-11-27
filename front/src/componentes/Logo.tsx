import { useId } from 'react';

// A marca do Império da Brasa: uma chama com três pontas, como uma coroa.
// Desenhada do zero em SVG (dá pra aumentar sem perder qualidade).
export function Chama({ tamanho = 56 }: { tamanho?: number }) {
  const id = useId();
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 64 64" aria-hidden="true" className="chama">
      <defs>
        <linearGradient id={`${id}-fora`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#c2410c" />
          <stop offset="0.55" stopColor="#f97316" />
          <stop offset="1" stopColor="#fbbf24" />
        </linearGradient>
        <linearGradient id={`${id}-dentro`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="1" stopColor="#fff7ed" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${id}-fora)`}
        d="M16 37C16 27 20 21 20 12c4 6 7 8 8 11 0-8 2-13 4-19 2 6 4 11 4 19 1-3 4-5 8-11 0 9 4 15 4 25 0 12-7 22-16 22S16 49 16 37Z"
      />
      <path fill={`url(#${id}-dentro)`} d="M32 31c3 6 8 9 8 16 0 6-4 9-8 9s-8-3-8-9c0-5 4-8 8-16Z" />
    </svg>
  );
}

// Chama + nome, no topo das páginas.
export function Marca({ pequena = false }: { pequena?: boolean }) {
  return (
    <div className={`marca-completa ${pequena ? 'pequena' : ''}`}>
      <Chama tamanho={pequena ? 30 : 56} />
      <div>
        <p className="marca-nome">Império da Brasa</p>
        {!pequena && <p className="marca-slogan">Churrascaria · cozinha de fogo</p>}
      </div>
    </div>
  );
}
