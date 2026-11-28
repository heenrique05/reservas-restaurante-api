import bcrypt from 'bcryptjs';
import { gerarToken } from '../auth/token';
import { AppError, Erros } from '../erros/AppError';
import type { UsuarioRepository } from '../repositories/UsuarioRepository';
import type { Papel, Usuario, UsuarioPublico } from '../tipos/dominio';
import type { DadosCadastro, DadosLogin } from '../validacao/validadores';

const RODADAS_BCRYPT = 10;

export function semSenha({ senhaHash: _senhaHash, ...publico }: Usuario): UsuarioPublico {
  return publico;
}

export class UsuarioService {
  constructor(private readonly repositorio: UsuarioRepository) {}

  // Sem login, só o primeiro cadastro do sistema passa (e vira dono). Depois, só um dono cadastra.
  async cadastrar(dados: DadosCadastro, quemCadastra?: { papel: Papel }): Promise<UsuarioPublico> {
    if (quemCadastra && quemCadastra.papel !== 'dono') throw Erros.semPermissao();

    const senhaHash = await bcrypt.hash(dados.senha, RODADAS_BCRYPT);
    const base = { nome: dados.nome, email: dados.email, senhaHash };

    if (!quemCadastra) {
      const dono = await this.repositorio.criarPrimeiroDono(base);
      if (!dono) throw new AppError('Só o dono pode cadastrar novos usuários. Faça login como dono', 401);
      return semSenha(dono);
    }

    const existente = await this.repositorio.buscarPorEmail(dados.email);
    if (existente) throw Erros.conflito('Este e-mail já está cadastrado');

    const usuario = await this.repositorio.criar({ ...base, papel: dados.papel ?? 'funcionario' });
    return semSenha(usuario);
  }

  async autenticar(dados: DadosLogin): Promise<{ token: string; usuario: UsuarioPublico }> {
    const usuario = await this.repositorio.buscarPorEmail(dados.email);
    const senhaConfere = usuario ? await bcrypt.compare(dados.senha, usuario.senhaHash) : false;

    // Mesma mensagem nos dois casos, pra não revelar quais e-mails existem.
    if (!usuario || !senhaConfere) throw new AppError('E-mail ou senha inválidos', 401);

    const token = gerarToken({ id: usuario.id, papel: usuario.papel });
    return { token, usuario: semSenha(usuario) };
  }

  async buscarPerfil(id: number): Promise<UsuarioPublico> {
    const usuario = await this.repositorio.buscarPorId(id);
    if (!usuario) throw Erros.naoEncontrado('Usuário');
    return semSenha(usuario);
  }

  async removerDaEquipe(id: number, quemRemove: number): Promise<void> {
    if (id === quemRemove) throw new AppError('Você não pode remover a própria conta', 400);
    if (!(await this.repositorio.remover(id))) throw Erros.naoEncontrado('Usuário');
  }

  async listarEquipe(): Promise<UsuarioPublico[]> {
    return (await this.repositorio.listar()).map(semSenha);
  }
}
