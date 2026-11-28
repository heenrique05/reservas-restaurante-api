import type { Request, Response } from 'express';
import type { ListaEsperaService } from '../services/ListaEsperaService';
import { ok } from '../tipos/resposta';
import { mascararTelefone } from '../utils/mascara';
import { validarId } from '../validacao/comuns';
import { validarDia, validarNovaReserva } from '../validacao/reservas';

export class ListaEsperaController {
  constructor(private readonly service: ListaEsperaService) {}

  // POST /lista-espera
  store = async (req: Request, res: Response) => {
    const { entrada, posicao } = await this.service.entrar(validarNovaReserva(req.body));
    res.status(201).json(ok({ ...entrada, posicao }, `Você é o número ${posicao} da lista de espera`));
  };

  // GET /lista-espera?data=2026-11-20
  index = async (req: Request, res: Response) => {
    const { inicio, fim, dia } = validarDia(req.query.data);
    let fila = await this.service.listar(inicio, fim);
    if (req.usuarioPapel === 'visitante') fila = fila.map((e) => ({ ...e, telefone: mascararTelefone(e.telefone) }));
    res.json(ok(fila, `Lista de espera de ${dia}`));
  };

  // PATCH /lista-espera/:id/cancelar
  cancelar = async (req: Request, res: Response) => {
    res.json(ok(await this.service.cancelar(validarId(req.params.id)), 'Saiu da lista de espera'));
  };
}
