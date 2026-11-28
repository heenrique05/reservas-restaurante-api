import type { Request, Response } from 'express';
import { Erros } from '../erros/AppError';
import type { UsuarioService } from '../services/UsuarioService';
import { ok } from '../tipos/resposta';
import { mascararEmail } from '../utils/mascara';
import { validarId } from '../validacao/comuns';
import { validarCadastro } from '../validacao/validadores';

// Arrow functions pra não perder o this quando o Express chama o método solto.
export class UsuarioController {
  constructor(private readonly service: UsuarioService) {}

  // POST /usuarios
  store = async (req: Request, res: Response) => {
    const dados = validarCadastro(req.body);
    const quemCadastra = req.usuarioPapel ? { papel: req.usuarioPapel } : undefined;
    const usuario = await this.service.cadastrar(dados, quemCadastra);
    const mensagem = usuario.papel === 'dono' ? 'Dono cadastrado' : 'Funcionário cadastrado';
    res.status(201).json(ok(usuario, mensagem));
  };

  // GET /usuarios
  index = async (req: Request, res: Response) => {
    const equipe = await this.service.listarEquipe();
    const visitante = req.usuarioPapel === 'visitante';
    res.json(ok(visitante ? equipe.map((u) => ({ ...u, email: mascararEmail(u.email) })) : equipe));
  };

  // DELETE /usuarios/:id
  destroy = async (req: Request, res: Response) => {
    await this.service.removerDaEquipe(validarId(req.params.id), req.usuarioId!);
    res.json(ok(null, 'Usuário removido'));
  };

  // GET /usuarios/eu
  perfil = async (req: Request, res: Response) => {
    if (!req.usuarioId) throw Erros.naoAutorizado();
    const usuario = await this.service.buscarPerfil(req.usuarioId);
    res.json(ok(usuario));
  };
}
