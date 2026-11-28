import type { Papel } from './dominio';

// Preenchidos pelo loginRequired.
declare global {
  namespace Express {
    interface Request {
      usuarioId?: number;
      usuarioPapel?: Papel;
    }
  }
}

export {};
