import app from './app';
import { reservaService } from './container';
import { Database } from './database/conexao';

const porta = Number(process.env.PORT) || 3001;
const A_CADA_MS = 30 * 1000;

// Reserva com o sinal vencido vira "expirada" e a mesa vai para a lista de espera.
// Entre uma rodada e outra a mesa já aparece livre: ocupaAMesa() olha o prazo na hora.
async function expirarSinaisVencidos() {
  try {
    const { expiradas, atendidosDaFila } = await reservaService.expirarVencidas();
    if (expiradas > 0) {
      console.log(`${expiradas} reserva(s) expirada(s), ${atendidosDaFila} cliente(s) da fila ganharam mesa`);
    }
  } catch (erro) {
    console.error('Erro ao expirar os sinais vencidos:', erro);
  }
}

const servidor = app.listen(porta, () => {
  console.log(`API rodando na porta ${porta}`);
  void expirarSinaisVencidos();
  setInterval(expirarSinaisVencidos, A_CADA_MS);
});

// Desligamento pelo Render: termina os pedidos em andamento antes de fechar o banco.
process.on('SIGTERM', () => {
  servidor.close(() => {
    void Database.fechar().finally(() => process.exit(0));
  });
});
