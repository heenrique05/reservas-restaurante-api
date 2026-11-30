import type { CSSProperties } from 'react';

// Efeitos só de enfeite, feitos com CSS (as animações estão no index.css).
// Os valores saem de contas fixas, e não de Math.random, pra não mudarem a cada render.

type Estilo = CSSProperties & Record<`--${string}`, string>;

const CORES_FAGULHA = ['#f6dfa6', '#e8622a', '#d4b06a'];

export function Fagulhas({ quantidade = 22 }: { quantidade?: number }) {
  return (
    <div className="fagulhas" aria-hidden="true">
      {Array.from({ length: quantidade }, (_, i) => {
        const tamanho = 2 + (i % 4) * 2;
        const estilo: Estilo = {
          left: `${4 + ((i * 41) % 92)}%`,
          width: tamanho,
          height: tamanho,
          background: CORES_FAGULHA[i % 3],
          boxShadow: `0 0 ${6 + tamanho * 2}px ${i % 2 ? '#f97316' : '#d4b06a'}`,
          '--dx': `${((i % 7) - 3) * 22}px`,
          '--t': `${4.5 + (i % 6) * 0.8}s`,
          '--atraso': `${(i * 0.37) % 6}s`,
        };
        return <span key={i} style={estilo} />;
      })}
    </div>
  );
}

const CORES_CONFETE = ['#d4b06a', '#f6dfa6', '#e8622a', '#ece5d8', '#b8913f'];

export function Confete({ quantidade = 60 }: { quantidade?: number }) {
  return (
    <div className="confete" aria-hidden="true">
      {Array.from({ length: quantidade }, (_, i) => {
        const estilo: Estilo = {
          left: `${(i * 29) % 100}%`,
          width: i % 3 ? 8 : 12,
          height: i % 2 ? 18 : 8,
          background: CORES_CONFETE[i % CORES_CONFETE.length],
          borderRadius: i % 4 ? 2 : '50%',
          '--t': `${2.4 + (i % 6) * 0.35}s`,
          '--atraso': `${(i % 12) * 0.08}s`,
        };
        return <span key={i} style={estilo} />;
      })}
    </div>
  );
}
