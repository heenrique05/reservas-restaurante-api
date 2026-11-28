import { regras } from './regras';

// Horários em minutos desde a meia-noite de Brasília.
const UM_DIA_MIN = 24 * 60;
const OFFSET_BRASILIA_MIN = -3 * 60;

function paraMinutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

function paraTexto(minutos: number): string {
  const m = ((minutos % UM_DIA_MIN) + UM_DIA_MIN) % UM_DIA_MIN;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function minutosEmBrasilia(data: Date): number {
  const utc = data.getUTCHours() * 60 + data.getUTCMinutes();
  return (((utc + OFFSET_BRASILIA_MIN) % UM_DIA_MIN) + UM_DIA_MIN) % UM_DIA_MIN;
}

export function horaEmBrasilia(data: Date): string {
  return paraTexto(minutosEmBrasilia(data));
}

// Contado a partir da abertura, porque o fechamento (1h) cai no dia seguinte.
const abertura = paraMinutos(regras.abertura);
const tempoAberto = (paraMinutos(regras.fechamento) - abertura + UM_DIA_MIN) % UM_DIA_MIN || UM_DIA_MIN;
// A última reserva precisa terminar até o fechamento: 01:00 - 2h30 = 22:30.
const ultimoInicio = tempoAberto - regras.duracaoReservaMin;

export const PRIMEIRO_HORARIO = paraTexto(abertura);
export const ULTIMO_HORARIO = paraTexto(abertura + ultimoInicio);

export function horarioPermitido(data: Date): boolean {
  if (data.getUTCSeconds() !== 0 || data.getUTCMilliseconds() !== 0) return false;
  const desdeAbertura = (minutosEmBrasilia(data) - abertura + UM_DIA_MIN) % UM_DIA_MIN;
  return desdeAbertura <= ultimoInicio && desdeAbertura % regras.intervaloHorariosMin === 0;
}

export function horariosDoDia(dia: string): Date[] {
  const primeiro = new Date(`${dia}T${PRIMEIRO_HORARIO}:00${regras.fuso}`).getTime();
  const horarios: Date[] = [];
  for (let m = 0; m <= ultimoInicio; m += regras.intervaloHorariosMin) {
    horarios.push(new Date(primeiro + m * 60 * 1000));
  }
  return horarios;
}
