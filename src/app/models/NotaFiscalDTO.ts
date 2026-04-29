export interface NotaFiscalDTO {
  id: string;
  pedidoId: string;
  itens: ItemPedidoDTO[];
  dataEmissao: string; // Date -> string (ISO)
  cliente: string;
  tipoEntrega: string;
  endereco: string;
  telefone: string;
  valorFrete: number; 
  valorTotal: number;
  status: string;
}

export interface ItemPedidoDTO {
  produtoId: string;
  quantidade: number;
  valor: number; 
  saboresId: string[];
}