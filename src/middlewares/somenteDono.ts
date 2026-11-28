import type { RequestHandler } from 'express';
import { Erros } from '../erros/AppError';

// Sempre depois do loginRequired. O visitante pode olhar, mas não alterar.
export const somenteDono: RequestHandler = (req, _res, next) => {
  const visitanteSoOlhando = req.usuarioPapel === 'visitante' && req.method === 'GET';
  if (req.usuarioPapel !== 'dono' && !visitanteSoOlhando) throw Erros.semPermissao();
  next();
};
