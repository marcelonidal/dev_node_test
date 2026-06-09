/*
  VALIDADOR DE ENTRADA

  Este validator protege a aplicacao contra dados externos.

  Raciocinio de engenharia:
  - Dados vindos de HTTP, arquivo, fila ou usuario nao sao confiaveis.
  - TypeScript nao valida JSON em tempo de execucao.
  - Primeiro validamos unknown, depois o caso de uso trabalha com seguranca.
*/

export type ItemPedidoEntrada = {
  codigoProduto: number;
  descricao: string;
  quantidade: number;
  precoUnitario: number;
};

export type PedidoEntrada = {
  _id: string;
  numeroPedido: number;
  cliente: string;
  itens: ItemPedidoEntrada[];
};

export type PedidoJsonEntrada = {
  pedidos: PedidoEntrada[];
};

export function validarPedidoJsonEntrada(dadosJson: unknown): asserts dadosJson is PedidoJsonEntrada {
  if (!dadosJson || typeof dadosJson !== 'object') {
    throw new Error('Estrutura raiz do JSON invalida');
  }

  const raiz = dadosJson as { pedidos?: unknown };

  if (!Array.isArray(raiz.pedidos)) {
    throw new Error('Lista de pedidos invalida');
  }

  for (const pedido of raiz.pedidos) {
    validarPedido(pedido);
  }
}

function validarPedido(pedido: unknown): void {
  if (!pedido || typeof pedido !== 'object') {
    throw new Error('Pedido invalido');
  }

  const pedidoObj = pedido as {
    _id?: unknown;
    numeroPedido?: unknown;
    cliente?: unknown;
    itens?: unknown;
  };

  if (typeof pedidoObj._id !== 'string' || pedidoObj._id.trim() === '') {
    throw new Error('ID tecnico do pedido invalido');
  }

  if (typeof pedidoObj.numeroPedido !== 'number') {
    throw new Error('Numero do pedido invalido');
  }

  if (typeof pedidoObj.cliente !== 'string' || pedidoObj.cliente.trim() === '') {
    throw new Error('Cliente do pedido invalido');
  }

  if (!Array.isArray(pedidoObj.itens)) {
    throw new Error('Lista de itens do pedido invalida');
  }

  for (const item of pedidoObj.itens) {
    validarItemPedido(item);
  }
}

function validarItemPedido(item: unknown): void {
  if (!item || typeof item !== 'object') {
    throw new Error('Item do pedido invalido');
  }

  const itemObj = item as {
    codigoProduto?: unknown;
    descricao?: unknown;
    quantidade?: unknown;
    precoUnitario?: unknown;
  };

  if (typeof itemObj.codigoProduto !== 'number') {
    throw new Error('Codigo do produto invalido');
  }

  if (typeof itemObj.descricao !== 'string' || itemObj.descricao.trim() === '') {
    throw new Error('Descricao do item invalida');
  }

  if (typeof itemObj.quantidade !== 'number' || itemObj.quantidade <= 0) {
    throw new Error('Quantidade do item invalida');
  }

  if (typeof itemObj.precoUnitario !== 'number' || itemObj.precoUnitario <= 0) {
    throw new Error('Preco unitario do item invalido');
  }
}