// Erro previsto, que vira resposta com o status certo. O resto é 500.

export class AppError extends Error {
  constructor(
    mensagem: string,
    public readonly status: number = 400,
  ) {
    super(mensagem);
    this.name = 'AppError';
  }
}

export class Erros {
  static naoEncontrado(oQue: string) {
    return new AppError(`${oQue} não encontrado(a)`, 404);
  }

  static naoAutorizado() {
    return new AppError('Faça login para continuar', 401);
  }

  static semPermissao() {
    return new AppError('Você não tem permissão para isso', 403);
  }

  static conflito(mensagem: string) {
    return new AppError(mensagem, 409);
  }
}
