import { useCallback, useEffect, useState } from 'react';

// Busca, guarda carregando/erro e, se pedir, recarrega de tempos em tempos.
export function useCarregar<T>(buscar: () => Promise<T>, dependencias: unknown[], recarregarACadaSeg = 0) {
  const [dados, setDados] = useState<T | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const recarregar = useCallback(async () => {
    try {
      setDados(await buscar());
      setErro('');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Algo deu errado');
    } finally {
      setCarregando(false);
    }
  }, dependencias);

  useEffect(() => {
    setCarregando(true);
    void recarregar();
    if (!recarregarACadaSeg) return;
    const relogio = setInterval(() => void recarregar(), recarregarACadaSeg * 1000);
    return () => clearInterval(relogio);
  }, [recarregar, recarregarACadaSeg]);

  return { dados, carregando, erro, recarregar };
}
