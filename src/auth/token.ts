import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type { Papel } from '../tipos/dominio';

// O conteúdo do JWT é legível por qualquer um: nada de dado sensível aqui.
export type ConteudoToken = { id: number; papel: Papel };

export function gerarToken(conteudo: ConteudoToken): string {
  return jwt.sign(conteudo, env.jwtSegredo(), {
    expiresIn: env.jwtExpiracao() as SignOptions['expiresIn'],
  });
}

export function verificarToken(token: string): ConteudoToken {
  const dados = jwt.verify(token, env.jwtSegredo()) as jwt.JwtPayload & ConteudoToken;
  return { id: dados.id, papel: dados.papel };
}
