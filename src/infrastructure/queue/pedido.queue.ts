import { PedidoEntrada } from '../../shared/validators/pedido.validator.js';

/*
  FILA EM MEMORIA

  Esta classe simula uma fila local.

  Raciocinio de engenharia:
  - A API nao processa o pedido pesado diretamente no request.
  - A API apenas publica uma mensagem.
  - O worker consome essa mensagem depois.
  - Isso simula o conceito de processamento assincrono.

  Por que nao usar RabbitMQ/Kafka/SQS agora?
  - O objetivo aqui e entender o desenho.
  - Primeiro treinamos a arquitetura com uma fila simples.
  - Depois trocamos esta implementacao por uma fila real.

  Importante:
  - Esta fila em memoria nao deve ser usada em producao.
  - Se a aplicacao reiniciar, as mensagens sao perdidas.
  - Em producao, usar uma fila real com persistencia, retry e dead-letter.
*/

export type PedidoMensagem = {
  idLote: string;
  pedidos: PedidoEntrada[];
};

export class PedidoQueue {
  private readonly mensagens: PedidoMensagem[] = [];

  publicar(mensagem: PedidoMensagem): void {
    this.mensagens.push(mensagem);
  }

  consumir(): PedidoMensagem | undefined {
    return this.mensagens.shift();
  }

  tamanho(): number {
    return this.mensagens.length;
  }
}