import { useEffect, useState } from 'react';

// No plano grátis do Render a API dorme após 15 min parada e leva até 1 min pra acordar.
export function AvisoServidor() {
  const [demorando, setDemorando] = useState(false);

  useEffect(() => {
    const ouvir = (e: Event) => setDemorando((e as CustomEvent<boolean>).detail);
    window.addEventListener('api-demorando', ouvir);
    return () => window.removeEventListener('api-demorando', ouvir);
  }, []);

  if (!demorando) return null;
  return (
    <div className="aviso-servidor" role="status">
      <span className="bolinha" />
      Acordando o servidor... na primeira vez do dia isso leva até 1 minuto.
    </div>
  );
}
