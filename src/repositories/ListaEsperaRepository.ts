import type { EntradaEspera, NovaReserva } from '../tipos/dominio';

export interface ListaEsperaRepository {
  criar(dados: NovaReserva): Promise<EntradaEspera>;
  buscarPorId(id: number): Promise<EntradaEspera | undefined>;
  buscarAguardando(telefone: string, inicio: Date): Promise<EntradaEspera | undefined>;
  posicao(entrada: EntradaEspera): Promise<number>;
  listarPorPeriodo(inicio: Date, fim: Date): Promise<EntradaEspera[]>;
  cancelar(id: number): Promise<EntradaEspera | undefined>;
  // Devolve quantas pessoas da fila ganharam mesa.
  promover(inicio: Date, termino: Date, opcoes: { duracaoMs: number; prazoSinalMs: number }): Promise<number>;
}
