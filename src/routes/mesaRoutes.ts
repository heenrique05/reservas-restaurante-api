import { Router } from 'express';
import { mesaService } from '../container';
import { MesaController } from '../controllers/MesaController';
import { loginRequired } from '../middlewares/loginRequired';
import { somenteDono } from '../middlewares/somenteDono';

const mesas = new MesaController(mesaService);

export const mesaRoutes = Router();
mesaRoutes.get('/', loginRequired, mesas.index);
mesaRoutes.post('/', loginRequired, somenteDono, mesas.store);
mesaRoutes.post('/lote', loginRequired, somenteDono, mesas.storeLote);
mesaRoutes.delete('/:id', loginRequired, somenteDono, mesas.destroy);
mesaRoutes.patch('/:id', loginRequired, somenteDono, mesas.update);
