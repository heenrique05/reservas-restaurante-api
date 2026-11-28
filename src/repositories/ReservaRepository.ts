import type { NovaReserva, Reserva, ReservaComMesa, StatusReserva } from '../tipos/dominio';

export type DadosParaReservar = NovaReserva & { termino: Date; expiraEm: Date };

export type Ocupacao = {
  mesas: number[];
  reservas: { mesaId: number; inicio: Date; termino: Date }[];
};

export interface ReservaRepository {
  // undefined quando não há mesa livre.
  criarEmMesaLivre(dados: DadosParaReservar): Promise<Reserva | undefined>;
  haMesaLivre(pessoas: number, inicio: Date, termino: Date): Promise<boolean>;
  ocupacao(pessoas: number, de: Date, ate: Date): Promise<Ocupacao>;
  listarPorPeriodo(inicio: Date, fim: Date): Promise<ReservaComMesa[]>;
  buscarPorId(id: number): Promise<Reserva | undefined>;
  // Só muda se o status ainda for "de"; senão devolve undefined.
  atualizarStatus(id: number, de: StatusReserva, para: StatusReserva): Promise<Reserva | undefined>;
  expirarVencidas(): Promise<Reserva[]>;
}
