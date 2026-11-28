import type { ErrorRequestHandler, RequestHandler } from 'express';
import { AppError } from '../erros/AppError';
import { falha } from '../tipos/resposta';

export const rotaNaoEncontrada: RequestHandler = (req, res) => {
  res.status(404).json(falha(`Rota ${req.method} ${req.path} não existe`));
};

// O Express 5 já encaminha pra cá os erros de handlers async.
export const tratarErros: ErrorRequestHandler = (erro: unknown, req, res, _next) => {
  if (erro instanceof AppError) {
    res.status(erro.status).json(falha(erro.message));
    return;
  }

  if ((erro as { type?: string })?.type === 'entity.parse.failed') {
    res.status(400).json(falha('O corpo da requisição não é um JSON válido'));
    return;
  }

  console.error(erro);
  res.status(500).json(falha('Erro interno no servidor'));
};
