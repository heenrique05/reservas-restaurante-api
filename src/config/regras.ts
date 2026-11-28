import type { StatusReserva } from '../tipos/dominio';

export const regras = {
  duracaoReservaMin: 150,
  folgaEntreReservasMin: 15, // arrumar a mesa entre uma reserva e outra
  prazoSinalMin: 5,
  prazoSinalFilaMin: 15, // quem vem da fila precisa ver o aviso antes
  maxPessoas: 8, // grupo maior combina direto com a casa
  antecedenciaMaxDias: 60,
  fuso: '-03:00',
  abertura: '11:00',
  fechamento: '01:00', // do dia seguinte
  intervaloHorariosMin: 30,
};

const MINUTO_MS = 60 * 1000;
export const DURACAO_MS = regras.duracaoReservaMin * MINUTO_MS;
export const FOLGA_MS = regras.folgaEntreReservasMin * MINUTO_MS;
export const PRAZO_SINAL_MS = regras.prazoSinalMin * MINUTO_MS;
export const PRAZO_SINAL_FILA_MS = regras.prazoSinalFilaMin * MINUTO_MS;

// Status que liberam a mesa e acordam a lista de espera.
export const STATUS_QUE_LIBERAM: StatusReserva[] = ['cancelada', 'concluida', 'nao_compareceu', 'expirada'];

// Para onde cada status pode ir. "expirada" não aparece como destino: só a varredura expira.
export const TRANSICOES: Record<StatusReserva, StatusReserva[]> = {
  aguardando_sinal: ['confirmada', 'cancelada'],
  confirmada: ['concluida', 'nao_compareceu', 'cancelada'],
  cancelada: [],
  concluida: [],
  nao_compareceu: [],
  expirada: [],
};
