import { randomUUID } from 'node:crypto';
import { Request, Response } from 'express';
import { PedidoQueue } from '../queue/pedido.queue.js';
import { validarPedidoJsonEntrada } from '../../shared/validators/pedido.validator.js';

/*
  CONTROLLER

  Esta classe representa a entrada HTTP da aplicacao.

  Raciocinio de engenharia:
  - O controller recebe a requisicao.
  - O controller valida a entrada externa.
  - O controller publica a mensagem na fila.
  - O controller devolve uma resposta HTTP.

  O que o controller nao deve fazer:
  - Nao deve calcular total de pedido.
  - Nao deve acessar banco diretamente.
  - Nao deve conhecer regra de negocio.
  - Nao deve processar item por item.

  Por que retorna 202?
  - 200 indica que o processamento terminou com sucesso.
  - 202 indica que a requisicao foi aceita, mas sera processada depois.
  - Como agora usamos fila, o processamento e assincrono.
*/

export class PedidoController {
  constructor(private readonly pedidoQueue: PedidoQueue) {}

  receberPedidos = (req: Request, res: Response): void => {
    try {
      const dadosJson = req.body as unknown;

      validarPedidoJsonEntrada(dadosJson);

      const idLote = randomUUID();

      this.pedidoQueue.publicar({
        idLote,
        pedidos: dadosJson.pedidos
      });

      res.status(202).json({
        sucesso: true,
        mensagem: 'Pedidos recebidos para processamento assincrono',
        idLote,
        totalPedidos: dadosJson.pedidos.length
      });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({
          sucesso: false,
          erro: error.message
        });

        return;
      }

      res.status(500).json({
        sucesso: false,
        erro: 'Erro inesperado ao receber pedidos'
      });
    }
  };
}