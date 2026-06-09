import { ProcessarPedidosUseCase } from '../../application/usecases/processar-pedidos.usecase.js';
import { PedidoQueue } from './pedido.queue.js';

/*
  WORKER

  Esta classe representa o consumidor da fila.

  Raciocinio de engenharia:
  - A API recebe a requisicao e publica uma mensagem.
  - O worker consome a mensagem fora do request HTTP.
  - Assim, o processamento pesado nao prende a resposta da API.
  - Em producao, este worker poderia rodar em outro processo ou microsservico.

  Responsabilidade:
  - Buscar a proxima mensagem da fila.
  - Chamar o caso de uso de processamento.
  - Registrar o resultado do processamento.

  Observacao:
  - Aqui o resultado e impresso no console para simplificar.
  - Em um projeto real, o resultado poderia ser salvo no banco,
    enviado para outra fila ou usado para atualizar um status.
*/

export class PedidoWorker {
  constructor(
    private readonly pedidoQueue: PedidoQueue,
    private readonly processarPedidosUseCase: ProcessarPedidosUseCase
  ) {}

  async processarProximaMensagem(): Promise<void> {
    const mensagem = this.pedidoQueue.consumir();

    if (!mensagem) {
      return;
    }

    const resultado = await this.processarPedidosUseCase.executar(mensagem.pedidos);

    console.log(`Lote processado: ${mensagem.idLote}`);
    console.log(JSON.stringify(resultado, null, 2));
  }
}