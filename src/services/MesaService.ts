import { Erros } from '../erros/AppError';
import type { MesaRepository } from '../repositories/MesaRepository';
import type { EditarMesa, Mesa, NovaMesa } from '../tipos/dominio';

export class MesaService {
  constructor(private readonly repositorio: MesaRepository) {}

  listar(): Promise<Mesa[]> {
    return this.repositorio.listar();
  }

  criar(dados: NovaMesa): Promise<Mesa> {
    return this.repositorio.criar(dados);
  }

  criarVarias(lista: NovaMesa[]): Promise<Mesa[]> {
    return this.repositorio.criarVarias(lista);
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
