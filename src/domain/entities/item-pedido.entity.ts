/*
  ENTIDADE DE DOMINIO

  Esta entidade representa um item do pedido.

  Raciocinio de engenharia:
  - A regra fica perto dos dados.
  - O item sabe calcular o proprio total.
  - O caso de uso nao precisa conhecer os detalhes da formula.
*/

export class ItemPedido {
  constructor(
    public readonly codigoProduto: number,
    public readonly descricao: string,
    public readonly quantidade: number,
    public readonly precoUnitario: number
  ) {}

  calcularTotal(): number {
    return this.quantidade * this.precoUnitario;
  }
}