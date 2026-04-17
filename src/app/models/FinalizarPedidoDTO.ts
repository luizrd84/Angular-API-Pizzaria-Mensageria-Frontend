export interface FinalizarPedidoDTO {
  cliente: string;    
  entrega: string;
  endereco?: string;
  telefone: string;
  itens: ItemPedidoDTO[];
  kmEntrega: number;
  valorFrete: number;
}

export interface ItemPedidoDTO {
  produtoId: string;
  quantidade: number;
  saboresId?: string[]; // opcional (só pizza usa)
}