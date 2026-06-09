import { describe, expect, it } from 'vitest';
import { ProcessarPedidosUseCase } from '../src/application/usecases/processar-pedidos.usecase.js';
import { Pedido } from '../src/domain/entities/pedido.entity.js';
import { PedidoRepository } from '../src/domain/repositories/pedido-repository.interface.js';

/*
  TESTE DO CASO DE USO

  Este teste valida o processamento sem Express, sem fila e sem banco real.

  Raciocinio de engenharia:
  - Testar regra de aplicacao isolada.
  - Injetar um repositorio fake.
  - Verificar se os totais foram calculados corretamente.
  - Verificar se o use case chamou a persistencia.

  Por que testar o use case?
  - O use case concentra a orquestracao.
  - Controller e fila sao detalhes de entrada.
  - Banco real e detalhe de infraestrutura.
  - O teste fica mais rapido, simples e confiavel.
*/

class PedidoRepositoryFake implements PedidoRepository {
  public pedidosSalvos: Pedido[] = [];

  async salvarResultado(pedidos: Pedido[]): Promise<void> {
    this.pedidosSalvos = pedidos;
  }
}

describe('ProcessarPedidosUseCase', () => {
  it('deve calcular o total dos itens e do pedido', async () => {
    const repository = new PedidoRepositoryFake();
    const useCase = new ProcessarPedidosUseCase(repository);

    const resultado = await useCase.executar([
      {
        _id: '550e8400-e29b-41d4-a716-446655440001',
        numeroPedido: 1001,
        cliente: 'Cliente A',
        itens: [
          {
            codigoProduto: 1,
            descricao: 'Mouse',
            quantidade: 2,
            precoUnitario: 50
          },
          {
            codigoProduto: 2,
            descricao: 'Teclado',
            quantidade: 1,
            precoUnitario: 120
          }
        ]
      }
    ]);

    expect(resultado).toHaveLength(1);
    expect(resultado[0]?.totalPedido).toBe(220);
    expect(resultado[0]?.itens[0]?.totalItem).toBe(100);
    expect(resultado[0]?.itens[1]?.totalItem).toBe(120);
    expect(repository.pedidosSalvos).toHaveLength(1);
  });
});