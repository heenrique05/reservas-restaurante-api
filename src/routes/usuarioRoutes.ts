import { Router } from 'express';
import { usuarioService } from '../container';
import { TokenController } from '../controllers/TokenController';
import { UsuarioController } from '../controllers/UsuarioController';
import { limites } from '../middlewares/limitarTentativas';
import { loginOpcional, loginRequired } from '../middlewares/loginRequired';
import { somenteDono } from '../middlewares/somenteDono';

const usuarios = new UsuarioController(usuarioService);
const tokens = new TokenController(usuarioService);

export const usuarioRoutes = Router();
usuarioRoutes.post('/', limites.cadastro, loginOpcional, usuarios.store);
usuarioRoutes.get('/', loginRequired, somenteDono, usuarios.index);
usuarioRoutes.get('/eu', loginRequired, usuarios.perfil);
usuarioRoutes.delete('/:id', loginRequired, somenteDono, usuarios.destroy);

export const tokenRoutes = Router();
tokenRoutes.post('/', limites.login, tokens.store);
