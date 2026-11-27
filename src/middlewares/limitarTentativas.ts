import { rateLimit } from 'express-rate-limit';
import { falha } from '../tipos/resposta';

// Limite de tentativas por endereço de IP (proteção contra abuso).
// Sem isso, um robô poderia testar mil senhas no login ou encher o restaurante
// de reservas falsas. Passou do limite, a API responde 429 e pede pra esperar.
export function limitarTentativas(maximo: number, janelaMinutos = 15) {
  return rateLimit({
    windowMs: janelaMinutos * 60 * 1000,
    limit: maximo,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json(falha('Muitas tentativas em pouco tempo. Espere alguns minutos e tente de novo.'));
    },
  });
}

// Nos testes automáticos as rotas são chamadas muitas vezes seguidas: lá o limite fica bem alto.
const emTeste = process.env.NODE_ENV === 'test';

export const limites = {
  login: limitarTentativas(emTeste ? 10_000 : 10), // 10 tentativas de login a cada 15 min
  cadastro: limitarTentativas(emTeste ? 10_000 : 10),
  reservaPublica: limitarTentativas(emTeste ? 10_000 : 20), // reservas e lista de espera sem login
};
