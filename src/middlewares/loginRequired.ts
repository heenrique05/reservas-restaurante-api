import type { RequestHandler } from 'express';
import { verificarToken } from '../auth/token';
import { AppError, Erros } from '../erros/AppError';

const SO_LEITURA = new Set(['GET', 'HEAD']);

export const loginRequired: RequestHandler = (req, _res, next) => {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');

  if (tipo !== 'Bearer' || !token) throw Erros.naoAutorizado();

  try {
    const { id, papel } = verificarToken(token);
    req.usuarioId = id;
    req.usuarioPapel = papel;
  } catch {
    throw Erros.naoAutorizado();
  }

  if (req.usuarioPapel === 'visitante' && !SO_LEITURA.has(req.method)) {
    throw new AppError('Conta de demonstração: dá pra ver tudo, mas não dá pra alterar nada', 403);
  }

  next();
};

// Sem token, segue anônimo. Com token, ele precisa ser válido.
export const loginOpcional: RequestHandler = (req, res, next) => {
  if (!req.headers.authorization) return next();
  return loginRequired(req, res, next);
};
