import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
  PROBLEMA

  Recebemos um arquivo JSON com uma lista de pedidos.
  Cada pedido possui um identificador tecnico, numero do pedido, cliente e itens.
  Cada item possui codigo do produto, descricao, quantidade e preco unitario.

  Objetivo:
  - Ler o arquivo JSON.
  - Verificar se o conteudo e um JSON valido.
  - Validar minimamente a estrutura esperada.
  - Percorrer os pedidos.
  - Calcular e imprimir o total de cada item e o total do pedido.

  Raciocinio de engenharia:
  Antes de sair codando, eu separo mentalmente o problema em etapas:
  1. Entrada: de onde vem o dado?
  2. Leitura: como obter o conteudo?
  3. Parse: o conteudo e um JSON valido?
  4. Validacao: a estrutura do JSON atende o esperado?
  5. Processamento: qual regra preciso aplicar?
  6. Saida: como apresentar o resultado?
  7. Erro: como tratar entradas invalidas ou falhas?

  Como o problema ainda e simples, nao preciso criar arquitetura complexa.
  O main resolve, mas com responsabilidades separadas em funcoes pequenas.
*/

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

function main(): void {
  try {
    /*
      1. ENTRADA

      A entrada esta em um arquivo local.
      Uso process.cwd() para partir da raiz do projeto.
    */
    const caminhoArquivo = join(process.cwd(), 'src/data', 'pedidos.json');

    /*
      2. LEITURA

      Para um arquivo pequeno, readFileSync resolve bem.
      Se o arquivo fosse grande, eu avaliaria stream para evitar carregar tudo
      em memoria de uma vez.
    */
    const conteudoArquivo = readFileSync(caminhoArquivo, 'utf-8');

    /*
      3. PARSE

      Aqui ainda nao faco cast para PedidoJson.
      Primeiro preciso apenas descobrir se o texto e um JSON valido.

      JSON.parse pode quebrar se o arquivo estiver mal formado.
      Por isso deixo esse passo isolado em uma funcao.
    */
    const dadosJson = parseJson(conteudoArquivo);

    /*
      4. VALIDACAO

      TypeScript so valida em tempo de compilacao.
      Como o dado veio de fora, preciso validar em runtime.

      Depois que essa funcao termina sem erro, posso tratar os dados
      como PedidoJson com mais seguranca.
    */
    validarEstruturaPedidoJson(dadosJson);

    const dados = dadosJson as PedidoJson;

    /*
      5. PROCESSAMENTO

      Agora que o JSON foi parseado e validado, posso iterar com seguranca.
      A regra e:
      - para cada pedido;
      - para cada item;
      - total do item = quantidade * preco unitario;
      - total do pedido = soma dos totais dos itens.
    */
    for (const pedido of dados.pedidos) {
      console.log(`ID tecnico: ${pedido._id}`);
      console.log(`Numero do pedido: ${pedido.numeroPedido}`);
      console.log(`Cliente: ${pedido.cliente}`);

      let totalPedido = 0;

      /*
        Uso for para deixar o raciocinio claro.
        Poderia usar reduce, mas para entrevista e treino tecnico,
        clareza vale mais que compactacao.
      */
      for (const item of pedido.itens) {
        const totalItem = item.quantidade * item.precoUnitario;
        totalPedido += totalItem;

        console.log(
          `Produto: ${item.codigoProduto} | Item: ${item.descricao} | Qtd: ${item.quantidade} | Unitario: ${item.precoUnitario} | Total: ${totalItem}`
        );
      }

      /*
        6. SAIDA

        Neste primeiro momento, a saida e console.log.
        Quando evoluir para API, esse resultado vira response JSON.
      */
      console.log(`Total do pedido: ${totalPedido}`);
      console.log('---');
    }
  } catch (error) {
    /*
      7. ERRO

      A entrada pode falhar por:
      - arquivo inexistente;
      - JSON mal formado;
      - estrutura inesperada;
      - erro durante o processamento.
    */
    console.error('Erro ao processar pedidos');

    if (error instanceof Error) {
      console.error(error.message);
    }
  }
}

function parseJson(conteudoArquivo: string): unknown {
  try {
    return JSON.parse(conteudoArquivo);
  } catch {
    throw new Error('Arquivo nao contem um JSON valido');
  }
}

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

main();