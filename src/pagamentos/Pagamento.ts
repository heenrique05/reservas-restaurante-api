// Hoje só existe o simulado. O Mercado Pago entra implementando esta mesma interface.

export type CobrancaGerada = {
  idExterno: string;
  valor: number;
  copiaECola: string;
  expiraEm: Date;
};

export interface Pagamento {
  gerarCobranca(reservaId: number, valor: number): Promise<CobrancaGerada>;
}

export class PagamentoSimulado implements Pagamento {
  async gerarCobranca(reservaId: number, valor: number): Promise<CobrancaGerada> {
    const trintaMinutos = 30 * 60 * 1000;

    return {
      idExterno: `simulado-${reservaId}-${Date.now()}`,
      valor,
      copiaECola: `PIX-SIMULADO-RESERVA-${reservaId}`,
      expiraEm: new Date(Date.now() + trintaMinutos),
    };
  }
}
