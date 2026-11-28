import { Database } from '../database/conexao';
import { Erros } from '../erros/AppError';
import type { EditarMesa, Mesa, NovaMesa } from '../tipos/dominio';
import type { MesaRepository } from './MesaRepository';

const COLUNAS: (keyof Mesa)[] = ['id', 'numero', 'lugares', 'ativa'];
const VIOLACAO_UNICA = '23505';
const EM_USO_POR_OUTRA_TABELA = '23503';

function traduzirErro(erro: unknown, numero?: number): never {
  if ((erro as { code?: string }).code === VIOLACAO_UNICA) {
    throw Erros.conflito(`Já existe uma mesa com o número ${numero ?? ''}`.trim());
  }
  throw erro;
}

export class KnexMesaRepository implements MesaRepository {
  private get tabela() {
    return Database.conexao()<Mesa>('mesas');
  }

  async listar() {
    return this.tabela.select<Mesa[]>(COLUNAS).orderBy('numero');
  }

  async buscarPorId(id: number): Promise<Mesa | undefined> {
    return this.tabela.select<Mesa[]>(COLUNAS).where({ id }).first();
  }

  async criar(dados: NovaMesa) {
    try {
      const [mesa] = await this.tabela.insert(dados).returning(COLUNAS);
      return mesa;
    } catch (erro) {
      return traduzirErro(erro, dados.numero);
    }
  }

  // Um INSERT só: se um número já existir, nenhuma mesa entra.
  async criarVarias(lista: NovaMesa[]) {
    try {
      return await this.tabela.insert(lista).returning(COLUNAS);
    } catch (erro) {
      if ((erro as { code?: string }).code !== VIOLACAO_UNICA) throw erro;

      const numeros = lista.map((m) => m.numero);
      const repetidos = await this.tabela.whereIn('numero', numeros).orderBy('numero').pluck('numero');
      const { maior } = (await this.tabela.max({ maior: 'numero' }).first()) as { maior: number };
      throw Erros.conflito(
        `${repetidos.length === 1 ? 'A mesa' : 'As mesas'} ${repetidos.join(', ')} já ${repetidos.length === 1 ? 'existe' : 'existem'}. Comece pela mesa ${maior + 1}.`,
      );
    }
  }

  async atualizar(id: number, dados: EditarMesa) {
    try {
      const [mesa] = await this.tabela.where({ id }).update(dados).returning(COLUNAS);
      return mesa;
    } catch (erro) {
      return traduzirErro(erro, dados.numero);
    }
  }

  async remover(id: number) {
    try {
      return (await this.tabela.where({ id }).delete()) > 0;
    } catch (erro) {
      if ((erro as { code?: string }).code === EM_USO_POR_OUTRA_TABELA) {
        throw Erros.conflito('Essa mesa já tem reservas no histórico. Desative em vez de apagar.');
      }
      throw erro;
    }
  }
}
