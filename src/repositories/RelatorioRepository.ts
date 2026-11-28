import type { StatusEspera, StatusReserva } from '../tipos/dominio';

// O banco agrupa; as porcentagens ficam no service.
export type ContagemDiaStatus = { dia: string; status: StatusReserva; reservas: number; pessoas: number };

export interface RelatorioRepository {
  reservasPorDiaEStatus(inicio: Date, fim: Date): Promise<ContagemDiaStatus[]>;
  horariosMaisProcurados(inicio: Date, fim: Date, limite: number): Promise<{ horario: string; reservas: number }[]>;
  listaEsperaPorStatus(inicio: Date, fim: Date): Promise<{ status: StatusEspera; total: number }[]>;
}
