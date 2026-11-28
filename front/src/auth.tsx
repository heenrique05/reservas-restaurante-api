import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { api, usarToken } from './api';
import type { Usuario } from './tipos';

// Sessão no localStorage: fechar a aba não desloga. O token vence no prazo da API.

type Sessao = { token: string; usuario: Usuario };
type Auth = {
  usuario: Usuario | null;
  entrar: (email: string, senha: string) => Promise<void>;
  sair: () => void;
};

const CHAVE = 'imperio-da-brasa:sessao';
const AuthContext = createContext<Auth | null>(null);

function lerSessao(): Sessao | null {
  try {
    const salvo = localStorage.getItem(CHAVE);
    return salvo ? (JSON.parse(salvo) as Sessao) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(() => {
    const salva = lerSessao();
    usarToken(salva?.token ?? null);
    return salva;
  });

  const sair = useCallback(() => {
    localStorage.removeItem(CHAVE);
    usarToken(null);
    setSessao(null);
  }, []);

  usarToken(sessao?.token ?? null, sair);

  const entrar = useCallback(async (email: string, senha: string) => {
    const { dados } = await api.entrar(email, senha);
    localStorage.setItem(CHAVE, JSON.stringify(dados));
    usarToken(dados.token);
    setSessao(dados);
  }, []);

  return <AuthContext.Provider value={{ usuario: sessao?.usuario ?? null, entrar, sair }}>{children}</AuthContext.Provider>;
}

// Só pra montar a tela. Quem garante de verdade é a API.
export function permissoes(usuario: Usuario | null) {
  const papel = usuario?.papel;
  return {
    ehDono: papel === 'dono',
    veTudo: papel === 'dono' || papel === 'visitante', // relatório e equipe
    soLeitura: papel === 'visitante',
  };
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth precisa estar dentro do AuthProvider');
  return auth;
}
