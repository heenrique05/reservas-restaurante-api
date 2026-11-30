import type { CSSProperties } from 'react';

// Efeitos só de enfeite, feitos com CSS (as animações estão no index.css).
// Os valores saem de contas fixas, e não de Math.random, pra não mudarem a cada render.

type Estilo = CSSProperties & Record<`--${string}`, string>;

const CORES_CONFETE = ['#c5a669', '#f6dfa6', '#d85a19', '#ede9df', '#b8913f'];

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
