import type { NovoUsuario, Usuario } from '../tipos/dominio';

export interface UsuarioRepository {
  buscarPorEmail(email: string): Promise<Usuario | undefined>;
  buscarPorId(id: number): Promise<Usuario | undefined>;
  criar(dados: NovoUsuario): Promise<Usuario>;
  // undefined se já existir alguém da equipe.
  criarPrimeiroDono(dados: Omit<NovoUsuario, 'papel'>): Promise<Usuario | undefined>;
  listar(): Promise<Usuario[]>;
  remover(id: number): Promise<boolean>;
}
