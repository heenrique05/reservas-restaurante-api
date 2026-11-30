import { AppError, Erros } from '../erros/AppError';
import type { MesaRepository } from '../repositories/MesaRepository';
import type { EditarMesa, Mesa, NovaMesa } from '../tipos/dominio';
import { numerosLivres, type PedidoDeLote } from '../validacao/mesas';

export class MesaService {
  constructor(private readonly repositorio: MesaRepository) {}

  listar(): Promise<Mesa[]> {
    return this.repositorio.listar();
  }

  criar(dados: NovaMesa): Promise<Mesa> {
    return this.repositorio.criar(dados);
  }

  async criarVarias({ numeroInicial, quantidade, lugares }: PedidoDeLote): Promise<Mesa[]> {
    const numeros = numerosLivres(numeroInicial, quantidade, await this.repositorio.numerosEmUso());
    if (numeros.length < quantidade) {
      throw new AppError(`Só sobram ${numeros.length} números livres a partir da mesa ${numeroInicial} (o máximo é 999)`, 400);
    }
    return this.repositorio.criarVarias(numeros.map((numero) => ({ numero, lugares, ativa: true })));
  }

  // Mesa com reserva no histórico não sai do banco (o repositório responde 409): é desativada.
  async remover(id: number): Promise<void> {
    if (!(await this.repositorio.remover(id))) throw Erros.naoEncontrado('Mesa');
  }

  async atualizar(id: number, dados: EditarMesa): Promise<Mesa> {
    const mesa = await this.repositorio.atualizar(id, dados);
    if (!mesa) throw Erros.naoEncontrado('Mesa');
    return mesa;
  }
}
