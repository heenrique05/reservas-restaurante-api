import { Database } from '../database/conexao';
import type { ContagemDiaStatus, RelatorioRepository } from './RelatorioRepository';

// Agrupa pelo dia de Brasília, não de UTC (uma reserva às 22h seria "do dia seguinte").
const FUSO = 'America/Sao_Paulo';

export class KnexRelatorioRepository implements RelatorioRepository {
  private get db() {
    return Database.conexao();
  }

  async reservasPorDiaEStatus(inicio: Date, fim: Date): Promise<ContagemDiaStatus[]> {
    const linhas = await this.db('reservas')
      .select(
        this.db.raw(`to_char(inicio AT TIME ZONE ?, 'YYYY-MM-DD') as dia`, [FUSO]),
        'status',
        this.db.raw('count(*)::int as reservas'),
        this.db.raw('sum(pessoas)::int as pessoas'),
      )
      .where('inicio', '>=', inicio)
      .andWhere('inicio', '<', fim)
      .groupBy('dia', 'status')
      .orderBy('dia');
    return linhas as ContagemDiaStatus[];
  }

  // Conta todos os status: o que interessa aqui é a procura.
  async horariosMaisProcurados(inicio: Date, fim: Date, limite: number) {
    const linhas = await this.db('reservas')
      .select(this.db.raw(`to_char(inicio AT TIME ZONE ?, 'HH24:MI') as horario`, [FUSO]), this.db.raw('count(*)::int as reservas'))
      .where('inicio', '>=', inicio)
      .andWhere('inicio', '<', fim)
      .groupBy('horario')
      .orderBy([{ column: 'reservas', order: 'desc' }, { column: 'horario' }])
      .limit(limite);
    return linhas as { horario: string; reservas: number }[];
  }

  async listaEsperaPorStatus(inicio: Date, fim: Date) {
    const linhas = await this.db('lista_espera')
      .select('status', this.db.raw('count(*)::int as total'))
      .where('inicio', '>=', inicio)
      .andWhere('inicio', '<', fim)
      .groupBy('status');
    return linhas as { status: 'aguardando' | 'atendida' | 'cancelada'; total: number }[];
  }
}
