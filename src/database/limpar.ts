import knex from 'knex';
import { configuracao } from './conexao';

// npm run db:limpar: apaga reservas, fila e mesas do banco do .env. Usuários ficam.
async function main() {
  const db = knex(configuracao(false));
  try {
    const [{ reservas }] = await db('reservas').count({ reservas: '*' });
    const [{ mesas }] = await db('mesas').count({ mesas: '*' });
    await db.raw('TRUNCATE lista_espera, reservas, mesas RESTART IDENTITY');
    console.log(`Pronto: ${reservas} reserva(s) e ${mesas} mesa(s) apagadas, junto com a lista de espera.`);
  } finally {
    await db.destroy();
  }
}

main().catch((erro) => {
  console.error('Não deu para limpar:', erro.message);
  process.exit(1);
});
