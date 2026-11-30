import { useState, type FormEvent } from 'react';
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
          numerosEmUso={mesas.map((m) => m.numero)}
          aoCriar={async (texto) => {
            setAviso(texto);
            await recarregar();
          }}
        />
      )}
    </section>
  );
}

// Igual a numerosLivres() da API (src/validacao/mesas.ts).
function numerosLivres(inicio: number, quantidade: number, emUso: number[]): number[] {
  const usados = new Set(emUso);
  const livres: number[] = [];
  for (let n = inicio; n <= 999 && livres.length < quantidade; n++) {
    if (!usados.has(n)) livres.push(n);
  }
  return livres;
}

// [21, 22, 23, 26, 27] -> "21 a 23 e 26 a 27"
function emFaixas(numeros: number[]): string {
  const faixas: string[] = [];
  let comeco = numeros[0];
  numeros.forEach((n, i) => {
    if (numeros[i + 1] === n + 1) return;
    faixas.push(comeco === n ? `${n}` : `${comeco} a ${n}`);
    comeco = numeros[i + 1];
  });
  return faixas.length > 1 ? `${faixas.slice(0, -1).join(', ')} e ${faixas.at(-1)}` : faixas[0] ?? '';
}

type PropsNovaMesa = { numerosEmUso: number[]; aoCriar: (aviso: string) => Promise<void> };

// O número é automático: sempre os menores livres. Apagou a mesa 5? A próxima nova vira a 5.
function NovaMesa({ numerosEmUso, aoCriar }: PropsNovaMesa) {
  const [quantidade, setQuantidade] = useState(1);
  const [lugares, setLugares] = useState(4);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const previstos = numerosLivres(1, quantidade, numerosEmUso);
  const cabe = previstos.length === quantidade;

  async function criar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      const { dados } = await api.mesasEmLote(quantidade, lugares);
      const numeros = emFaixas(dados.map((m) => m.numero));
      await aoCriar(
        dados.length === 1
          ? `Mesa ${numeros} cadastrada, com ${lugares} lugares.`
          : `${dados.length} mesas de ${lugares} lugares cadastradas: ${numeros}.`,
      );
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
        <span>Quantas mesas</span>
        <input
          type="number"
          min={1}
          max={50}
          value={quantidade}
          onChange={(e) => setQuantidade(Math.min(50, Math.max(1, Number(e.target.value) || 1)))}
        />
      </label>
      <label>
        <span>Lugares em cada</span>
        <select value={lugares} onChange={(e) => setLugares(Number(e.target.value))}>
          {Array.from({ length: MAX_PESSOAS }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="botao" disabled={enviando || !cabe}>
        {enviando ? 'Salvando...' : quantidade > 1 ? `Cadastrar ${quantidade} mesas` : 'Cadastrar mesa'}
      </button>
      <p className="dica-grupo">
        {!cabe
          ? 'Não sobram números livres suficientes (o máximo é a mesa 999).'
          : quantidade > 1
            ? `Vai criar as mesas ${emFaixas(previstos)}, todas com ${lugares} lugares.`
            : `Vai criar a mesa ${previstos[0]}, com ${lugares} lugares.`}
      </p>
      {erro && <p className="erros">{erro}</p>}
    </form>
  );
}
