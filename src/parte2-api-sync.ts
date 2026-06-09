import express, { Request, Response } from 'express';

type ItemPedido = {
  codigoProduto: number;
  descricao: string;
  quantidade: number;
  precoUnitario: number;
};

type Pedido = {
  _id: string;
  numeroPedido: number;
  cliente: string;
  itens: ItemPedido[];
};

type PedidoJson = {
  pedidos: Pedido[];
};

type ItemPedidoResultado = {
  codigoProduto: number;
  descricao: string;
  quantidade: number;
  precoUnitario: number;
  totalItem: number;
};

type PedidoResultado = {
  idTecnico: string;
  numeroPedido: number;
  cliente: string;
  itens: ItemPedidoResultado[];
  totalPedido: number;
};

/*
  PARTE 2 - API EXPRESS SINCRONA

  Problema:
  Agora o JSON nao vem mais de um arquivo local.
  Ele vem de uma requisicao HTTP.

  Raciocinio de engenharia:
  1. Controller recebe o HTTP.
  2. Entrada externa nao e confiavel.
  3. Valido a estrutura antes de processar.
  4. Processamento continua simples e sincrono.
  5. A saida deixa de ser console.log e vira response JSON.

  Aqui ainda nao tem fila, banco ou arquitetura complexa.
  E um monolito simples, mas organizado.
*/

const app = express();
const porta = 3000;

app.use(express.json());

app.post('/pedidos/processar', (req: Request, res: Response) => {
  try {
    const dadosJson = req.body as unknown;

    validarEstruturaPedidoJson(dadosJson);

    const dados = dadosJson as PedidoJson;
    const resultado = processarPedidos(dados.pedidos);

    res.status(200).json({
      sucesso: true,
      pedidos: resultado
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
      erro: 'Erro inesperado ao processar pedidos'
    });
  }
});

function validarEstruturaPedidoJson(dadosJson: unknown): void {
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

function processarPedidos(pedidos: Pedido[]): PedidoResultado[] {
  const resultado: PedidoResultado[] = [];

  for (const pedido of pedidos) {
    let totalPedido = 0;
    const itensResultado: ItemPedidoResultado[] = [];

    for (const item of pedido.itens) {
      const totalItem = item.quantidade * item.precoUnitario;
      totalPedido += totalItem;

      itensResultado.push({
        codigoProduto: item.codigoProduto,
        descricao: item.descricao,
        quantidade: item.quantidade,
        precoUnitario: item.precoUnitario,
        totalItem
      });
    }

    resultado.push({
      idTecnico: pedido._id,
      numeroPedido: pedido.numeroPedido,
      cliente: pedido.cliente,
      itens: itensResultado,
      totalPedido
    });
  }

  return resultado;
}

app.listen(porta, () => {
  console.log(`API rodando em http://localhost:${porta}`);
});