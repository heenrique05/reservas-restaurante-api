import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth';
import { Marca } from '../componentes/Logo';
import { CONTA_DEMO } from '../demo';

export function Entrar() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    await tentarEntrar(email.trim(), senha);
  }

  async function tentarEntrar(comEmail: string, comSenha: string) {
    setErro('');
    setEnviando(true);
    try {
      await entrar(comEmail, comSenha);
      // O App redireciona sozinho quando o usuário aparece.
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não deu pra entrar');
      setEnviando(false);
    }
  }

  return (
    <div className="pagina entrar">
      <header className="topo">
        <Marca />
        <h1>Área do restaurante</h1>
        <p className="subtitulo">Entre com o e-mail e a senha da equipe.</p>
      </header>

      <form className="cartao formulario" onSubmit={enviar}>
        <label>
          <span>E-mail</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </label>
        <label>
          <span>Senha</span>
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required />
        </label>
        {erro && <p className="erros">{erro}</p>}
        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <div className="cartao demo">
        <p>
          <strong>Só quer conhecer o painel?</strong> Entre com a conta de demonstração. Dá pra ver tudo, mas não dá pra
          alterar nada.
        </p>
        <p className="credenciais">
          {CONTA_DEMO.email} · {CONTA_DEMO.senha}
        </p>
        <button
          type="button"
          className="botao secundario"
          disabled={enviando}
          onClick={() => tentarEntrar(CONTA_DEMO.email, CONTA_DEMO.senha)}
        >
          Entrar como visitante
        </button>
      </div>

      <p className="rodape">
        <Link to="/">Voltar para a página de reservas</Link>
      </p>
    </div>
  );
}
