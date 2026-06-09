import { ItemPedido } from './item-pedido.entity.js';

/*
  ENTIDADE DE DOMINIO

  Esta entidade representa um pedido.

  Raciocinio de engenharia:
  - O pedido controla sua propria lista de itens.
  - O pedido sabe calcular seu proprio total.
  - A regra de totalizacao fica fora do controller, da fila e do banco.
*/

export class Pedido {
  constructor(
    public readonly idTecnico: string,
    public readonly numeroPedido: number,
    public readonly cliente: string,
    public readonly itens: ItemPedido[]
  ) {}

  calcularTotal(): number {
    let totalPedido = 0;

    for (const item of this.itens) {
      totalPedido += item.calcularTotal();
    }

    return totalPedido;
  }
}