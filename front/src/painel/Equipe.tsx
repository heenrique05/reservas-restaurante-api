import { useState, type FormEvent } from 'react';
import { api } from '../api';
import type { NovaPessoa } from '../tipos';
import { useCarregar } from './useCarregar';

const VAZIO: NovaPessoa = { nome: '', email: '', senha: '', papel: 'funcionario' };

// Quem trabalha no restaurante e tem acesso ao painel. Só o dono vê e cadastra.
// A senha nunca volta da API: nem o dono consegue ver a senha de ninguém.
export function Equipe() {
  const { dados, carregando, erro, recarregar } = useCarregar(async () => (await api.equipe()).dados, []);
  const [nova, setNova] = useState<NovaPessoa>(VAZIO);
  const [aviso, setAviso] = useState('');
  const [erroForm, setErroForm] = useState('');
  const [enviando, setEnviando] = useState(false);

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
              <strong>{p.nome}</strong>
              <span>{p.email}</span>
            </div>
            <span className={`etiqueta-status ${p.papel === 'dono' ? 'aguardando_sinal' : 'confirmada'}`}>
              {p.papel === 'dono' ? 'Dono' : 'Funcionário'}
            </span>
            <span className="desde">desde {new Date(p.criadoEm).toLocaleDateString('pt-BR')}</span>
          </li>
        ))}
      </ul>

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
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              placeholder="8 ou mais, com letras e números"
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
        {erroForm && <p className="erros">{erroForm}</p>}
        <div className="acoes">
          <button type="submit" className="botao" disabled={enviando}>
            {enviando ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </div>
      </form>
    </section>
  );
}
