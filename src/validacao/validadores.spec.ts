import { validarCadastro, validarLogin } from './validadores';

describe('validarCadastro', () => {
  it('should clean the name and lowercase the email', () => {
    const dados = validarCadastro({ nome: '  Henrique  ', email: ' Henrique@Teste.COM ', senha: 'Brasa@123' });

    expect(dados).toEqual({ nome: 'Henrique', email: 'henrique@teste.com', senha: 'Brasa@123' });
  });

  it.each([
    ['nome curto', { nome: 'H', email: 'a@b.com', senha: 'Brasa@123' }, 'nome'],
    ['e-mail sem @', { nome: 'Henrique', email: 'henrique.com', senha: 'Brasa@123' }, 'E-mail inválido'],
    ['senha curta', { nome: 'Henrique', email: 'a@b.com', senha: 'abc1' }, 'entre 8 e 72'],
    ['senha sem maiúscula', { nome: 'Henrique', email: 'a@b.com', senha: 'brasa@123' }, 'uma letra maiúscula'],
    ['senha sem caractere especial', { nome: 'Henrique', email: 'a@b.com', senha: 'Brasa1234' }, 'um caractere especial'],
    ['senha sem número', { nome: 'Henrique', email: 'a@b.com', senha: 'Brasa@Brasa' }, 'um número'],
  ])('should reject %s', (_caso, corpo, mensagem) => {
    expect(() => validarCadastro(corpo)).toThrow(mensagem);
  });

  it('should list every problem at once', () => {
    expect(() => validarCadastro({})).toThrow(/nome.*E-mail.*senha/);
  });
});

describe('validarLogin', () => {
  it('should require email and password', () => {
    expect(() => validarLogin({ email: 'a@b.com' })).toThrow('Informe e-mail e senha');
  });
});
