import { Router } from 'express';
import { listaEsperaService } from '../container';
import { ListaEsperaController } from '../controllers/ListaEsperaController';
import { limites } from '../middlewares/limitarTentativas';
import { loginRequired } from '../middlewares/loginRequired';

const lista = new ListaEsperaController(listaEsperaService);

export const listaEsperaRoutes = Router();
listaEsperaRoutes.post('/', limites.reservaPublica, lista.store); // pública
listaEsperaRoutes.get('/', loginRequired, lista.index);
listaEsperaRoutes.patch('/:id/cancelar', loginRequired, lista.cancelar);
