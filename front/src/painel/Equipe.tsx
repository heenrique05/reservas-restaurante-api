import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { permissoes, useAuth } from '../auth';
import type { NovaPessoa, PessoaDaEquipe } from '../tipos';
import { useCarregar } from './useCarregar';

const VAZIO: NovaPessoa = { nome: '', email: '', senha: '', papel: 'funcionario' };

// As mesmas regras da API.
const REGRAS_SENHA: [RegExp, string][] = [
  [/.{8,}/, '8 caracteres ou mais'],
  [/[A-Z]/, 'letra maiúscula'],
  [/[a-z]/, 'letra minúscula'],
  [/\d/, 'número'],
  [/[^A-Za-z0-9]/, 'caractere especial'],
];

const NOME_PAPEL = { dono: 'Dono', funcionario: 'Funcionário', visitante: 'Demonstração' };

export function Equipe() {
  const { usuario } = useAuth();
  const { soLeitura } = permissoes(usuario);
  const { dados, carregando, erro, recarregar } = useCarregar(async () => (await api.equipe()).dados, []);
  const [nova, setNova] = useState<NovaPessoa>(VAZIO);
  const [aviso, setAviso] = useState('');
  const [erroForm, setErroForm] = useState('');
  const [enviando, setEnviando] = useState(false);

  const senhaOk = REGRAS_SENHA.every(([regra]) => regra.test(nova.senha));

  function mudar(campo: keyof NovaPessoa, valor: string) {
    setNova((atual) => ({ ...atual, [campo]: valor }));
  }

  async function cadastrar(e: FormEvent) {
    e.preventDefault();
    setErroForm('');
    setAviso('');
    setEnviando(true);
    try {
      const { dados: pessoa, mensagem } = await api.cadastrarPessoa({ ...nova, nome: nova.nome.trim(), email: nova.email.trim() });
      setAviso(`${mensagem}: ${pessoa.nome}. Passe o e-mail e a senha pra pessoa entrar no painel.`);
      setNova(VAZIO);
      await recarregar();
    } catch (e) {
      setErroForm(e instanceof Error ? e.message : 'Não deu certo');
    } finally {
      setEnviando(false);
    }
  }

  async function remover(pessoa: PessoaDaEquipe) {
    if (!window.confirm(`Remover ${pessoa.nome} da equipe? Ela perde o acesso ao painel na hora.`)) return;
    setAviso('');
    try {
      await api.removerPessoa(pessoa.id);
      setAviso(`${pessoa.nome} foi removida da equipe.`);
      await recarregar();
    } catch (e) {
      setAviso(e instanceof Error ? e.message : 'Não deu certo');
    }
  }

  return (
    <section className="tela">
      <div className="seletor-dia">
        <h2>Equipe</h2>
      </div>

      {aviso && <p className="aviso-painel">{aviso}</p>}
      {erro && <p className="erros">{erro}</p>}
      {carregando && !dados && <p className="aviso">Carregando...</p>}

      <ul className="lista">
        {(dados ?? []).map((p) => (
          <li key={p.id} className="linha linha-equipe">
            <div className="avatar">{p.nome.trim()[0]?.toUpperCase()}</div>
            <div className="quem-reservou">
              <strong>
                {p.nome} {p.id === usuario?.id && <em>(você)</em>}
              </strong>
              <span>{p.email}</span>
            </div>
            <span className={`etiqueta-status ${p.papel === 'dono' ? 'aguardando_sinal' : 'confirmada'}`}>{NOME_PAPEL[p.papel]}</span>
            <div className="botoes">
              <span className="desde">desde {new Date(p.criadoEm).toLocaleDateString('pt-BR')}</span>
              {!soLeitura && p.id !== usuario?.id && (
                <button type="button" className="link perigo" onClick={() => remover(p)}>
                  Remover
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {!soLeitura && (
        <form className="cartao formulario" onSubmit={cadastrar}>
          <h3>Cadastrar pessoa</h3>
          <div className="campos-dois">
            <label>
              <span>Nome</span>
              <input value={nova.nome} onChange={(e) => mudar('nome', e.target.value)} required minLength={3} maxLength={100} />
            </label>
            <label>
              <span>E-mail</span>
              <input type="email" value={nova.email} onChange={(e) => mudar('email', e.target.value)} required autoComplete="off" />
            </label>
            <label>
              <span>Senha inicial</span>
              <input
                type="text"
                value={nova.senha}
                onChange={(e) => mudar('senha', e.target.value)}
                required
                maxLength={72}
                autoComplete="new-password"
                placeholder="Ex.: Brasa@2026"
              />
            </label>
            <label>
              <span>Acesso</span>
              <select value={nova.papel} onChange={(e) => mudar('papel', e.target.value)}>
                <option value="funcionario">Funcionário: reservas, fila e mesas</option>
                <option value="dono">Dono: tudo, inclusive relatório e equipe</option>
              </select>
            </label>
          </div>

          <ul className="regras-senha">
            {REGRAS_SENHA.map(([regra, texto]) => (
              <li key={texto} className={regra.test(nova.senha) ? 'ok' : ''}>
                {texto}
              </li>
            ))}
          </ul>

          {erroForm && <p className="erros">{erroForm}</p>}
          <div className="acoes">
            <button type="submit" className="botao" disabled={enviando || !senhaOk}>
              {enviando ? 'Cadastrando...' : 'Cadastrar'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
