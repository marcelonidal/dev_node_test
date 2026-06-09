import { Pedido } from '../../domain/entities/pedido.entity.js';
import { PedidoRepository } from '../../domain/repositories/pedido-repository.interface.js';

/*
  REPOSITORIO EM MEMORIA

  Esta classe simula uma persistencia.

  Raciocinio de engenharia:
  - O caso de uso depende da interface PedidoRepository.
  - Esta classe e apenas uma implementacao concreta.
  - Hoje salvamos em memoria para simplificar o treino.
  - Depois podemos trocar por MongoPedidoRepository sem alterar o caso de uso.

  Por que isso importa?
  - Facilita teste.
  - Evita acoplamento com banco.
  - Permite trocar memoria por Mongo, SQL ou outro armazenamento.
*/

export class PedidoMemoryRepository implements PedidoRepository {
  private readonly pedidos: Pedido[] = [];

  async salvarResultado(pedidos: Pedido[]): Promise<void> {
    this.pedidos.push(...pedidos);
  }

  listar(): Pedido[] {
    return [...this.pedidos];
  }
}