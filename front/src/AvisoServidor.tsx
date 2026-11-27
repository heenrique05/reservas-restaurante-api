import { useEffect, useState } from 'react';

// No plano grátis do Render, a API "dorme" depois de 15 minutos sem uso
// e leva até 1 minuto pra acordar. Esse aviso aparece quando um pedido demora,
// pra pessoa saber que não travou.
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
