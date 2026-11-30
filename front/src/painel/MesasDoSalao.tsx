import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { MAX_PESSOAS } from '../horarios';
import type { Mesa } from '../tipos';
import { Numero } from './ReservasDoDia';
import { useCarregar } from './useCarregar';

// Todo mundo da equipe vê; só o dono altera.
export function MesasDoSalao() {
  const { usuario } = useAuth();
  const ehDono = usuario?.papel === 'dono';
  const { dados, carregando, erro, recarregar } = useCarregar(async () => (await api.mesas()).dados, []);
  const [aviso, setAviso] = useState('');
  const [mexendo, setMexendo] = useState<number | null>(null);

  const mesas = [...(dados ?? [])].sort((a, b) => a.numero - b.numero);
  const ativas = mesas.filter((m) => m.ativa);
  const lugares = ativas.reduce((soma, m) => soma + m.lugares, 0);

  async function apagar(mesa: Mesa) {
    if (!window.confirm(`Apagar a mesa ${mesa.numero}? Isso não tem volta.`)) return;
    setMexendo(mesa.id);
    setAviso('');
    try {
      await api.apagarMesa(mesa.id);
      setAviso(`Mesa ${mesa.numero} apagada.`);
      await recarregar();
    } catch (e) {
      setAviso(e instanceof Error ? e.message : 'Não deu certo');
    } finally {
      setMexendo(null);
    }
  }

  async function alterar(mesa: Mesa, mudanca: Partial<Omit<Mesa, 'id'>>, texto: string) {
    setMexendo(mesa.id);
    setAviso('');
    try {
      await api.editarMesa(mesa.id, mudanca);
      setAviso(`Mesa ${mesa.numero}: ${texto}.`);
      await recarregar();
    } catch (e) {
      setAviso(e instanceof Error ? e.message : 'Não deu certo');
    } finally {
      setMexendo(null);
    }
  }

  return (
    <section className="tela">
      <div className="seletor-dia">
        <h2>Mesas do salão</h2>
      </div>

      <div className="numeros">
        <Numero valor={ativas.length} rotulo="mesas ativas" />
        <Numero valor={lugares} rotulo="lugares no total" />
      </div>

      {aviso && <p className="aviso-painel">{aviso}</p>}
      {erro && <p className="erros">{erro}</p>}
      {carregando && !dados && <p className="aviso">Carregando...</p>}
      {dados && mesas.length === 0 && <p className="aviso">Nenhuma mesa cadastrada ainda.</p>}

      <div className="mesas">
        {mesas.map((m) => (
          <div key={m.id} className={`mesa ${m.ativa ? '' : 'desativada'}`}>
            <p className="mesa-numero">Mesa {m.numero}</p>
            {ehDono ? (
              <label className="mesa-lugares">
                <span>Lugares</span>
                <select
                  value={m.lugares}
                  disabled={mexendo === m.id}
                  onChange={(e) => alterar(m, { lugares: Number(e.target.value) }, `agora com ${e.target.value} lugares`)}
                >
                  {Array.from({ length: MAX_PESSOAS }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <p className="mesa-lugares-texto">{m.lugares} lugares</p>
            )}
            <span className={`etiqueta-status ${m.ativa ? 'confirmada' : ''}`}>{m.ativa ? 'Ativa' : 'Desativada'}</span>
            {ehDono && (
              <button
                type="button"
                className="botao pequeno secundario"
                disabled={mexendo === m.id}
                onClick={() => alterar(m, { ativa: !m.ativa }, m.ativa ? 'desativada' : 'ativada de novo')}
              >
                {m.ativa ? 'Desativar' : 'Reativar'}
              </button>
            )}
            {ehDono && (
              <button type="button" className="link perigo" disabled={mexendo === m.id} onClick={() => apagar(m)}>
                Apagar
              </button>
            )}
          </div>
        ))}
      </div>

      {ehDono && (
        <NovaMesa
          proximoNumero={(mesas.at(-1)?.numero ?? 0) + 1}
          aoCriar={async (texto) => {
            setAviso(texto);
            await recarregar();
          }}
        />
      )}
    </section>
  );
}

function NovaMesa({ proximoNumero, aoCriar }: { proximoNumero: number; aoCriar: (aviso: string) => Promise<void> }) {
  // O campo já vem com o próximo número livre de verdade (não só de exemplo).
  // Se a pessoa não mexeu nele, acompanha a lista de mesas.
  const [numero, setNumero] = useState(String(proximoNumero));
  const [mexeuNoNumero, setMexeuNoNumero] = useState(false);
  const [quantidade, setQuantidade] = useState(1);

  useEffect(() => {
    if (!mexeuNoNumero) setNumero(String(proximoNumero));
  }, [proximoNumero, mexeuNoNumero]);

  const inicio = Number(numero);
  const numeroValido = Number.isInteger(inicio) && inicio >= 1 && inicio + quantidade - 1 <= 999;
  const [lugares, setLugares] = useState(4);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function criar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      if (quantidade > 1) {
        const { dados } = await api.mesasEmLote(inicio, quantidade, lugares);
        await aoCriar(`${dados.length} mesas de ${lugares} lugares cadastradas (mesas ${inicio} a ${inicio + dados.length - 1}).`);
      } else {
        await api.novaMesa(inicio, lugares);
        await aoCriar(`Mesa ${inicio} cadastrada, com ${lugares} lugares.`);
      }
      setMexeuNoNumero(false);
      setQuantidade(1);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não deu certo');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="cartao formulario-linha" onSubmit={criar}>
      <h3>Cadastrar mesas</h3>
      <label>
        <span>{quantidade > 1 ? 'Número da primeira' : 'Número'}</span>
        <input
          type="number"
          min={1}
          max={999}
          value={numero}
          required
          onChange={(e) => {
            setNumero(e.target.value);
            setMexeuNoNumero(true);
          }}
        />
      </label>
      <label>
        <span>Quantas mesas</span>
        <input type="number" min={1} max={50} value={quantidade} onChange={(e) => setQuantidade(Math.min(50, Math.max(1, Number(e.target.value) || 1)))} />
      </label>
      <label>
        <span>Lugares cada</span>
        <select value={lugares} onChange={(e) => setLugares(Number(e.target.value))}>
          {Array.from({ length: MAX_PESSOAS }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="botao" disabled={enviando || !numeroValido}>
        {enviando ? 'Salvando...' : quantidade > 1 ? `Cadastrar ${quantidade} mesas` : 'Cadastrar mesa'}
      </button>
      <p className="dica-grupo">
        {!numeroValido
          ? 'Escolha um número de 1 a 999.'
          : quantidade > 1
            ? `Vai criar as mesas ${inicio} a ${inicio + quantidade - 1}, todas com ${lugares} lugares.`
            : `Vai criar a mesa ${inicio}, com ${lugares} lugares.`}
      </p>
      {erro && <p className="erros">{erro}</p>}
    </form>
  );
}
