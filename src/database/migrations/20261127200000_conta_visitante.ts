import bcrypt from 'bcryptjs';
import type { Knex } from 'knex';
import { CONTA_DEMO } from '../../config/demo';

export async function up(knex: Knex): Promise<void> {
  await knex.raw('ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_papel_check');
  await knex.raw("ALTER TABLE usuarios ADD CONSTRAINT usuarios_papel_check CHECK (papel IN ('dono', 'funcionario', 'visitante'))");

  await knex('usuarios')
    .insert({
      nome: CONTA_DEMO.nome,
      email: CONTA_DEMO.email,
      senha_hash: await bcrypt.hash(CONTA_DEMO.senha, 10),
      papel: 'visitante',
    })
    .onConflict('email')
    .ignore();
}

export async function down(knex: Knex): Promise<void> {
  await knex('usuarios').where({ papel: 'visitante' }).delete();
  await knex.raw('ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_papel_check');
  await knex.raw("ALTER TABLE usuarios ADD CONSTRAINT usuarios_papel_check CHECK (papel IN ('dono', 'funcionario'))");
}
