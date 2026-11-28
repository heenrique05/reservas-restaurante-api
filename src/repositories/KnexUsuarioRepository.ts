import { Database } from '../database/conexao';
import { Erros } from '../erros/AppError';
import type { NovoUsuario, Usuario } from '../tipos/dominio';
import type { UsuarioRepository } from './UsuarioRepository';

type LinhaUsuario = {
  id: number;
  nome: string;
  email: string;
  senha_hash: string;
  papel: Usuario['papel'];
  criado_em: Date;
};

function paraUsuario(linha: LinhaUsuario): Usuario {
  return {
    id: linha.id,
    nome: linha.nome,
    email: linha.email,
    senhaHash: linha.senha_hash,
    papel: linha.papel,
    criadoEm: linha.criado_em,
  };
}

const VIOLACAO_UNICA = '23505';
// Id arbitrário da trava do primeiro cadastro.
const PRIMEIRO_DONO = 4242;

export class KnexUsuarioRepository implements UsuarioRepository {
  private get tabela() {
    return Database.conexao()<LinhaUsuario>('usuarios');
  }

  async buscarPorEmail(email: string) {
    const linha = await this.tabela.where({ email }).first();
    return linha ? paraUsuario(linha) : undefined;
  }

  async buscarPorId(id: number) {
    const linha = await this.tabela.where({ id }).first();
    return linha ? paraUsuario(linha) : undefined;
  }

  async criar(dados: NovoUsuario) {
    try {
      const [linha] = await this.tabela
        .insert({
          nome: dados.nome,
          email: dados.email,
          senha_hash: dados.senhaHash,
          papel: dados.papel ?? 'funcionario',
        })
        .returning('*');
      return paraUsuario(linha);
    } catch (erro) {
      if ((erro as { code?: string }).code === VIOLACAO_UNICA) {
        throw Erros.conflito('Este e-mail já está cadastrado');
      }
      throw erro;
    }
  }

  // A trava faz dois "primeiros" cadastros simultâneos entrarem em fila: só um vira dono.
  async criarPrimeiroDono(dados: Omit<NovoUsuario, 'papel'>) {
    return Database.conexao().transaction(async (trx) => {
      await trx.raw('SELECT pg_advisory_xact_lock(?)', [PRIMEIRO_DONO]);
      const alguem = await trx('usuarios').whereNot('papel', 'visitante').first('id');
      if (alguem) return undefined;

      const [linha] = await trx<LinhaUsuario>('usuarios')
        .insert({ nome: dados.nome, email: dados.email, senha_hash: dados.senhaHash, papel: 'dono' })
        .returning('*');
      return paraUsuario(linha);
    });
  }

  async listar() {
    const linhas = await this.tabela.orderBy([{ column: 'papel' }, { column: 'nome' }]);
    return linhas.map(paraUsuario);
  }

  async remover(id: number) {
    return (await this.tabela.where({ id }).delete()) > 0;
  }
}
