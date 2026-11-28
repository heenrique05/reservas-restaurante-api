
export type Papel = 'dono' | 'funcionario' | 'visitante';

export type StatusReserva =
  | 'aguardando_sinal'
  | 'confirmada'
  | 'cancelada'
  | 'concluida'
  | 'nao_compareceu'
  | 'expirada'; // o sinal não foi pago no prazo

export type Usuario = {
  readonly id: number;
  nome: string;
  email: string;
  senhaHash: string;
  papel: Papel;
  criadoEm: Date;
};

export type NovoUsuario = Pick<Usuario, 'nome' | 'email' | 'senhaHash'> & Partial<Pick<Usuario, 'papel'>>;

export type Mesa = {
  readonly id: number;
  numero: number;
  lugares: number;
  ativa: boolean;
};

export type NovaMesa = Omit<Mesa, 'id'>;
export type EditarMesa = Partial<NovaMesa>;

export type Reserva = {
  readonly id: number;
  mesaId: number;
  nomeCliente: string;
  telefone: string;
  email?: string;
  pessoas: number;
  dataHora: Date;
  termino: Date; // dataHora + 2h30
  status: StatusReserva;
  observacao?: string;
  expiraEm?: Date; // prazo do sinal
  criadoEm: Date;
};

// Mesa, término, prazo e status quem decide é a API.
export type NovaReserva = Omit<Reserva, 'id' | 'mesaId' | 'termino' | 'status' | 'expiraEm' | 'criadoEm'>;

export type HorarioLivre = { horario: string; dataHora: Date; mesasLivres: number };

export type ReservaComMesa = Reserva & { mesaNumero: number };

// "atendida" = ganhou mesa quando alguém cancelou.
export type StatusEspera = 'aguardando' | 'atendida' | 'cancelada';

export type EntradaEspera = NovaReserva & {
  readonly id: number;
  status: StatusEspera;
  reservaId?: number;
  criadoEm: Date;
};

export type UsuarioPublico = Omit<Usuario, 'senhaHash'>;

export type ReservaResumo = Pick<Reserva, 'id' | 'nomeCliente' | 'pessoas' | 'dataHora' | 'status'>;

export type StatusAtivo = Exclude<StatusReserva, 'cancelada' | 'concluida' | 'nao_compareceu' | 'expirada'>;

export const textoDoStatus: Record<StatusReserva, string> = {
  aguardando_sinal: 'Aguardando pagamento do sinal',
  confirmada: 'Confirmada',
  cancelada: 'Cancelada',
  concluida: 'Concluída',
  nao_compareceu: 'Cliente não compareceu',
  expirada: 'Expirada (o sinal não foi pago a tempo)',
};

export type ResumoDoDia = {
  dia: string; // AAAA-MM-DD
  total: number;
  concluidas: number;
  canceladas: number;
  faltas: number;
  expiradas: number;
};

export type Relatorio = {
  periodo: { de: string; ate: string };
  reservas: Record<StatusReserva, number> & { total: number };
  pessoasAtendidas: number; // só reservas concluídas
  taxaDeFaltas: number | null; // %
  taxaDeExpiracao: number | null; // %
  porDia: ResumoDoDia[];
  horariosMaisProcurados: { horario: string; reservas: number }[];
  listaEspera: Record<StatusEspera, number> & { total: number };
};
