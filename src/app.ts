import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { openapi } from './docs/openapi';
import homeRoutes from './routes/homeRoutes';
import { disponibilidadeRoutes } from './routes/disponibilidadeRoutes';
import { listaEsperaRoutes } from './routes/listaEsperaRoutes';
import { mesaRoutes } from './routes/mesaRoutes';
import { relatorioRoutes } from './routes/relatorioRoutes';
import { reservaRoutes } from './routes/reservaRoutes';
import { tokenRoutes, usuarioRoutes } from './routes/usuarioRoutes';
import { AppError } from './erros/AppError';
import { rotaNaoEncontrada, tratarErros } from './middlewares/tratarErros';

const origensPermitidas = (process.env.CORS_ORIGINS ?? '').split(',').filter(Boolean);

const app = express();

// Atrás do proxy do Render: sem isso, todo mundo teria o mesmo IP pro limite de tentativas.
app.set('trust proxy', 1);

app.use(helmet());
// Libera o front (CORS_ORIGINS) e a própria API, pro "Try it out" do Swagger funcionar.
function mesmoEndereco(origem: string, host: string | undefined): boolean {
  try {
    return new URL(origem).host === host;
  } catch {
    return false;
  }
}

app.use(
  cors((req, callback) => {
    const origem = req.headers.origin;
    if (!origem || origensPermitidas.includes(origem) || mesmoEndereco(origem, req.headers.host)) {
      return callback(null, { origin: true });
    }
    return callback(new AppError('Origem não permitida pelo CORS', 403));
  }),
);
app.use(express.json());

app.use('/', homeRoutes);
app.use('/usuarios', usuarioRoutes);
app.use('/tokens', tokenRoutes);
app.use('/mesas', mesaRoutes);
app.use('/reservas', reservaRoutes);
app.use('/lista-espera', listaEsperaRoutes);
app.use('/disponibilidade', disponibilidadeRoutes);
app.use('/relatorios', relatorioRoutes);

app.get('/docs.json', (_req, res) => {
  res.json(openapi);
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'API de Reservas' }));

app.use(rotaNaoEncontrada);
app.use(tratarErros);

export default app;
