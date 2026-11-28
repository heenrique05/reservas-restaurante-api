import { horaEmBrasilia, horariosDoDia } from '../config/horarios';
import { DURACAO_MS, FOLGA_MS } from '../config/regras';
import type { Ocupacao, ReservaRepository } from '../repositories/ReservaRepository';
import type { HorarioLivre } from '../tipos/dominio';

// Função pura (sem banco) pra dar pra testar todas as combinações de horário.
export function mesasLivresNoHorario(ocupacao: Ocupacao, inicio: Date): number {
  const termino = inicio.getTime() + DURACAO_MS;
  return ocupacao.mesas.filter(
    (mesaId) =>
      !ocupacao.reservas.some(
        (r) =>
          r.mesaId === mesaId &&
          r.inicio.getTime() < termino + FOLGA_MS &&
          r.termino.getTime() + FOLGA_MS > inicio.getTime(),
      ),
  ).length;
}

export class DisponibilidadeService {
  constructor(
    private readonly reservas: ReservaRepository,
    private readonly agora: () => Date = () => new Date(),
  ) {}

  async horariosLivres(dia: string, pessoas: number): Promise<HorarioLivre[]> {
    const futuros = horariosDoDia(dia).filter((h) => h > this.agora());
    if (futuros.length === 0) return [];

    // Uma consulta pro dia inteiro, em vez de 24.
    const de = new Date(futuros[0].getTime() - FOLGA_MS);
    const ate = new Date(futuros[futuros.length - 1].getTime() + DURACAO_MS + FOLGA_MS);
    const ocupacao = await this.reservas.ocupacao(pessoas, de, ate);

    return futuros
      .map((dataHora) => ({ horario: horaEmBrasilia(dataHora), dataHora, mesasLivres: mesasLivresNoHorario(ocupacao, dataHora) }))
      .filter((h) => h.mesasLivres > 0);
  }
}
