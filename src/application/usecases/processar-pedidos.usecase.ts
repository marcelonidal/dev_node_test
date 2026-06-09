import { ItemPedido } from '../../domain/entities/item-pedido.entity.js';
import { Pedido } from '../../domain/entities/pedido.entity.js';
import { PedidoRepository } from '../../domain/repositories/pedido-repository.interface.js';
import { PedidoEntrada } from '../../shared/validators/pedido.validator.js';

/*
  CASO DE USO / SERVICE DE APLICACAO

  Esta classe orquestra o processamento dos pedidos.

  Raciocinio de engenharia:
  - Recebe uma entrada ja validada.
  - Cria entidades de dominio.
  - Chama comportamentos das entidades.
  - Chama o repositorio por interface.
  - Nao conhece Express, fila, Mongo, console ou arquivo.

  Inversao de dependencia:
  - O use case nao instancia o repositorio.
  - O repositorio e recebido pelo construtor.
  - Isso facilita teste, troca de banco e manutencao.
  - Em teste, posso injetar um repositorio fake.
  - Em producao, posso injetar um repositorio Mongo.

  Async / await:
  - O metodo executar usa async porque salvarResultado pode envolver banco, rede ou fila.
  - Em TypeScript, todo metodo async retorna Promise.
  - Promise e o tipo tecnico do retorno assincrono.
  - await e a forma simples de consumir esse retorno.
*/

export type ItemPedidoResultado = {
  codigoProduto: number;
  descricao: string;
  quantidade: number;
  precoUnitario: number;
  totalItem: number;
};

export type PedidoResultado = {
  idTecnico: string;
  numeroPedido: number;
  cliente: string;
  itens: ItemPedidoResultado[];
  totalPedido: number;
};

export class ProcessarPedidosUseCase {
  constructor(private readonly pedidoRepository: PedidoRepository) {}

  async executar(pedidosEntrada: PedidoEntrada[]): Promise<PedidoResultado[]> {
    const pedidos = this.criarPedidos(pedidosEntrada);
    const resultado = this.montarResultado(pedidos);

    await this.pedidoRepository.salvarResultado(pedidos);

    return resultado;
  }

  private criarPedidos(pedidosEntrada: PedidoEntrada[]): Pedido[] {
    const pedidos: Pedido[] = [];

    for (const pedidoEntrada of pedidosEntrada) {
      const itens: ItemPedido[] = [];

      for (const itemEntrada of pedidoEntrada.itens) {
        itens.push(
          new ItemPedido(
            itemEntrada.codigoProduto,
            itemEntrada.descricao,
            itemEntrada.quantidade,
            itemEntrada.precoUnitario
          )
        );
      }

      pedidos.push(
        new Pedido(
          pedidoEntrada._id,
          pedidoEntrada.numeroPedido,
          pedidoEntrada.cliente,
          itens
        )
      );
    }

    return pedidos;
  }

  private montarResultado(pedidos: Pedido[]): PedidoResultado[] {
    const resultado: PedidoResultado[] = [];

    for (const pedido of pedidos) {
      const itens: ItemPedidoResultado[] = [];

      for (const item of pedido.itens) {
        itens.push({
          codigoProduto: item.codigoProduto,
          descricao: item.descricao,
          quantidade: item.quantidade,
          precoUnitario: item.precoUnitario,
          totalItem: item.calcularTotal()
        });
      }

      resultado.push({
        idTecnico: pedido.idTecnico,
        numeroPedido: pedido.numeroPedido,
        cliente: pedido.cliente,
        itens,
        totalPedido: pedido.calcularTotal()
      });
    }

    return resultado;
  }
}