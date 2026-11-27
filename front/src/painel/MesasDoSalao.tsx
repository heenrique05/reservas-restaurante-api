import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { MAX_PESSOAS } from '../horarios';
import type { Mesa } from '../tipos';
import { Numero } from './ReservasDoDia';
import { useCarregar } from './useCarregar';

// As mesas do restaurante. Todo mundo da equipe vê; só o dono cadastra e altera.
// Mesa desativada (em reforma, quebrada...) não recebe reserva nova, mas não some do histórico.
export function MesasDoSalao() {
  const { usuario } = useAuth();
  const ehDono = usuario?.papel === 'dono';
  const { dados, carregando, erro, recarregar } = useCarregar(async () => (await api.mesas()).dados, []);
  const [aviso, setAviso] = useState('');
  const [mexendo, setMexendo] = useState<number | null>(null);

  const mesas = [...(dados ?? [])].sort((a, b) => a.numero - b.numero);
  const ativas = mesas.filter((m) => m.ativa);
  const lugares = ativas.reduce((soma, m) => soma + m.lugares, 0);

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
          </div>
        ))}
      </div>

      {ehDono && <NovaMesa proximoNumero={(mesas.at(-1)?.numero ?? 0) + 1} aoCriar={recarregar} />}
    </section>
  );
}

function NovaMesa({ proximoNumero, aoCriar }: { proximoNumero: number; aoCriar: () => Promise<void> }) {
  const [numero, setNumero] = useState('');
  const [lugares, setLugares] = useState(4);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function criar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      await api.novaMesa(Number(numero || proximoNumero), lugares);
      setNumero('');
      await aoCriar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não deu certo');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="cartao formulario-linha" onSubmit={criar}>
      <h3>Nova mesa</h3>
      <label>
        <span>Número</span>
        <input
          type="number"
          min={1}
          max={999}
          value={numero}
          placeholder={String(proximoNumero)}
          onChange={(e) => setNumero(e.target.value)}
        />
      </label>
      <label>
        <span>Lugares</span>
        <select value={lugares} onChange={(e) => setLugares(Number(e.target.value))}>
          {Array.from({ length: MAX_PESSOAS }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="botao" disabled={enviando}>
        {enviando ? 'Salvando...' : 'Cadastrar mesa'}
      </button>
      {erro && <p className="erros">{erro}</p>}
    </form>
  );
}
