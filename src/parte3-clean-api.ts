import express from 'express';
import { ProcessarPedidosUseCase } from './application/usecases/processar-pedidos.usecase.js';
import { PedidoController } from './infrastructure/http/pedido.controller.js';
import { PedidoQueue } from './infrastructure/queue/pedido.queue.js';
import { PedidoWorker } from './infrastructure/queue/pedido.worker.js';
import { PedidoMemoryRepository } from './infrastructure/repositories/pedido-memory.repository.js';

/*
  PARTE 3 - API CLEAN COM PROCESSAMENTO ASSINCRONO

  Este arquivo monta a aplicacao.

  Raciocinio de engenharia:
  - Entidade guarda comportamento de dominio.
  - Use case orquestra o processamento.
  - Controller cuida apenas do HTTP.
  - Fila desacopla request de processamento.
  - Worker processa fora da requisicao HTTP.
  - Repository e injetado por interface.

  Aqui fica a composicao das dependencias:
  - Criamos a fila.
  - Criamos o repositorio.
  - Criamos o use case recebendo o repositorio.
  - Criamos o worker recebendo fila + use case.
  - Criamos o controller recebendo fila.

  Isso segue a ideia de injeção manual de dependencias.
  Em projetos maiores, poderia existir um container de DI.
*/

const app = express();
const porta = 3000;

const pedidoQueue = new PedidoQueue();
const pedidoRepository = new PedidoMemoryRepository();
const processarPedidosUseCase = new ProcessarPedidosUseCase(pedidoRepository);
const pedidoWorker = new PedidoWorker(pedidoQueue, processarPedidosUseCase);
const pedidoController = new PedidoController(pedidoQueue);

app.use(express.json());

app.post('/pedidos/processar', pedidoController.receberPedidos);

/*
  LOOP DO WORKER

  Aqui simulamos um consumidor em background.

  A cada 2 segundos, o worker verifica se existe mensagem na fila.
  Se existir, ele consome e processa.

  Em um projeto real, isso poderia ser:
  - consumidor RabbitMQ;
  - consumidor SQS;
  - consumidor Kafka;
  - outro processo Node separado;
  - outro microservico.
*/
setInterval(async () => {
  await pedidoWorker.processarProximaMensagem();
}, 2000);

app.listen(porta, () => {
  console.log(`API clean rodando em http://localhost:${porta}`);
});