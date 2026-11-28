import { AppError } from '../erros/AppError';
import type { Papel } from '../tipos/dominio';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGRAS_SENHA: [RegExp, string][] = [
  [/[a-z]/, 'uma letra minúscula'],
  [/[A-Z]/, 'uma letra maiúscula'],
  [/\d/, 'um número'],
  [/[^A-Za-z0-9]/, 'um caractere especial (como @ ! # $)'],
];

export type DadosCadastro = { nome: string; email: string; senha: string; papel?: Papel };
export type DadosLogin = { email: string; senha: string };

function texto(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : '';
}

export function normalizarEmail(valor: unknown): string {
  return texto(valor).toLowerCase();
}

// Junta todos os problemas numa mensagem só, em vez de parar no primeiro.
export function validarCadastro(corpo: unknown): DadosCadastro {
  const dados = (corpo ?? {}) as Record<string, unknown>;
  const nome = texto(dados.nome);
  const email = normalizarEmail(dados.email);
  const senha = typeof dados.senha === 'string' ? dados.senha : '';
  const problemas: string[] = [];

  if (nome.length < 3 || nome.length > 100) problemas.push('O nome precisa ter entre 3 e 100 caracteres');
  if (!EMAIL.test(email)) problemas.push('E-mail inválido');
  // 72: o bcrypt ignora o que passar disso.
  if (senha.length < 8 || senha.length > 72) problemas.push('A senha precisa ter entre 8 e 72 caracteres');
  const faltando = REGRAS_SENHA.filter(([regra]) => !regra.test(senha)).map(([, texto]) => texto);
  if (faltando.length) problemas.push(`A senha precisa ter ${faltando.join(', ')}`);
  if (dados.papel !== undefined && dados.papel !== 'dono' && dados.papel !== 'funcionario') {
    problemas.push('O papel precisa ser "dono" ou "funcionario"');
  }

  if (problemas.length) throw new AppError(problemas.join('. '), 400);
  return { nome, email, senha, papel: dados.papel as Papel | undefined };
}

export function validarLogin(corpo: unknown): DadosLogin {
  const dados = (corpo ?? {}) as Record<string, unknown>;
  const email = normalizarEmail(dados.email);
  const senha = typeof dados.senha === 'string' ? dados.senha : '';

  if (!email || !senha) throw new AppError('Informe e-mail e senha', 400);
  return { email, senha };
}
