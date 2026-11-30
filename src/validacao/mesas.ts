import { AppError } from '../erros/AppError';
import { regras } from '../config/regras';
import type { EditarMesa, NovaMesa } from '../tipos/dominio';
import { falharSeHouver, inteiro } from './comuns';

export function validarNovaMesa(corpo: unknown): NovaMesa {
  const dados = (corpo ?? {}) as Record<string, unknown>;
  const numero = inteiro(dados.numero, 1, 999);
  const lugares = inteiro(dados.lugares, 1, regras.maxPessoas);
  const problemas: string[] = [];

  if (numero === undefined) problemas.push('O número da mesa precisa ser um inteiro de 1 a 999');
  if (lugares === undefined) problemas.push(`Os lugares precisam ser um inteiro de 1 a ${regras.maxPessoas}`);
  if (dados.ativa !== undefined && typeof dados.ativa !== 'boolean') problemas.push('"ativa" precisa ser true ou false');
  falharSeHouver(problemas);

  return { numero: numero!, lugares: lugares!, ativa: dados.ativa === undefined ? true : (dados.ativa as boolean) };
}

export function validarEdicaoMesa(corpo: unknown): EditarMesa {
  const dados = (corpo ?? {}) as Record<string, unknown>;
  const edicao: EditarMesa = {};
  const problemas: string[] = [];

  if (dados.numero !== undefined) {
    const numero = inteiro(dados.numero, 1, 999);
    if (numero === undefined) problemas.push('O número da mesa precisa ser um inteiro de 1 a 999');
    else edicao.numero = numero;
  }
  if (dados.lugares !== undefined) {
    const lugares = inteiro(dados.lugares, 1, regras.maxPessoas);
    if (lugares === undefined) problemas.push(`Os lugares precisam ser um inteiro de 1 a ${regras.maxPessoas}`);
    else edicao.lugares = lugares;
  }
  if (dados.ativa !== undefined) {
    if (typeof dados.ativa !== 'boolean') problemas.push('"ativa" precisa ser true ou false');
    else edicao.ativa = dados.ativa;
  }
  falharSeHouver(problemas);

  if (Object.keys(edicao).length === 0) throw new AppError('Envie numero, lugares ou ativa', 400);
  return edicao;
}

export const MAX_MESAS_POR_LOTE = 50;
export const MAIOR_NUMERO_DE_MESA = 999;

export type PedidoDeLote = { numeroInicial: number; quantidade: number; lugares: number };

export function validarLoteMesas(corpo: unknown): PedidoDeLote {
  const dados = (corpo ?? {}) as Record<string, unknown>;
  // Sem número inicial, começa da 1: assim os buracos deixados por mesas apagadas são reaproveitados.
  const numeroInicial = dados.numeroInicial === undefined ? 1 : inteiro(dados.numeroInicial, 1, MAIOR_NUMERO_DE_MESA);
  const quantidade = inteiro(dados.quantidade, 1, MAX_MESAS_POR_LOTE);
  const lugares = inteiro(dados.lugares, 1, regras.maxPessoas);
  const problemas: string[] = [];

  if (numeroInicial === undefined) problemas.push(`O número inicial precisa ser um inteiro de 1 a ${MAIOR_NUMERO_DE_MESA}`);
  if (quantidade === undefined) problemas.push(`A quantidade precisa ser de 1 a ${MAX_MESAS_POR_LOTE}`);
  if (lugares === undefined) problemas.push(`Os lugares precisam ser um inteiro de 1 a ${regras.maxPessoas}`);
  falharSeHouver(problemas);

  return { numeroInicial: numeroInicial!, quantidade: quantidade!, lugares: lugares! };
}

// Os próximos números livres a partir de "inicio", pulando os que já existem.
// Ex.: mesas 1 a 20 e 40 existem; a partir da 15, 22 mesas -> 21 a 39 e 41 a 43.
export function numerosLivres(inicio: number, quantidade: number, emUso: Iterable<number>): number[] {
  const usados = new Set(emUso);
  const livres: number[] = [];
  for (let n = inicio; n <= MAIOR_NUMERO_DE_MESA && livres.length < quantidade; n++) {
    if (!usados.has(n)) livres.push(n);
  }
  return livres;
}
