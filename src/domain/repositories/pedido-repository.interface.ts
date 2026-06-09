import { Pedido } from '../entities/pedido.entity.js';

/*
  PORTA / CONTRATO

  Esta interface representa o contrato do repositorio.

  Raciocinio de engenharia:
  - O caso de uso depende desta interface.
  - Ele nao depende de Mongo, SQL, arquivo, memoria ou framework.
  - Depois podemos criar MongoPedidoRepository sem alterar o caso de uso.
*/

export interface PedidoRepository {
  salvarResultado(pedidos: Pedido[]): Promise<void>;
}