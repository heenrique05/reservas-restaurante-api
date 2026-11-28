import knex from 'knex';
import { configuracao } from '../database/conexao';

// Migrations uma vez só: os arquivos de teste rodam em paralelo e brigariam pelas tabelas.
export default async function globalSetup() {
  const url = process.env.DATABASE_URL_TESTE;
  if (!url) return; // sem banco de testes, os testes de integração são pulados

  process.env.DATABASE_URL = url;
  const db = knex(configuracao(false));
  try {
    await db.migrate.latest();
  } finally {
    await db.destroy();
  }
}
