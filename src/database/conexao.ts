import { readdir } from 'node:fs/promises';
import path from 'node:path';
import knex, { type Knex } from 'knex';
import { obrigatoria } from '../config/env';

// A API usa a conexão com pooler; as migrations, a direta.
export function configuracao(usarPooler = true): Knex.Config {
  const url = usarPooler
    ? (process.env.DATABASE_URL_POOLED ?? obrigatoria('DATABASE_URL'))
    : obrigatoria('DATABASE_URL');

  return {
    client: 'pg',
    connection: url,
    pool: { min: 0, max: 10 },
    migrations: { migrationSource: new MigrationsSemExtensao() },
  };
}

// O Knex grava o nome do arquivo com a extensão. Em dev é .ts e no build é .js, e aí
// o servidor acharia que as migrations do dev sumiram. Sem extensão, o histórico bate.
class MigrationsSemExtensao implements Knex.MigrationSource<string> {
  private pasta = path.join(__dirname, 'migrations');
  private extensao = path.extname(__filename);

  async getMigrations() {
    const arquivos = await readdir(this.pasta);
    return arquivos
      .filter((arquivo) => arquivo.endsWith(this.extensao) && !arquivo.endsWith('.d.ts'))
      .map((arquivo) => arquivo.slice(0, -this.extensao.length))
      .sort();
  }

  getMigrationName(nome: string) {
    return nome;
  }

  async getMigration(nome: string): Promise<Knex.Migration> {
    return require(path.join(this.pasta, nome + this.extensao));
  }
}

// Um pool de conexões só pra API inteira, criado na primeira consulta.
export class Database {
  private static instancia: Knex | undefined;

  private constructor() {}

  static conexao(): Knex {
    return (Database.instancia ??= knex(configuracao()));
  }

  static async fechar(): Promise<void> {
    await Database.instancia?.destroy();
    Database.instancia = undefined;
  }
}
