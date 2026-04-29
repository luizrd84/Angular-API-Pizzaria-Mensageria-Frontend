export interface AcompanhamentoPedidoDTO {
  dataCriacao: string;
  horarioEntrega: string | null;
  itens: AcompanhamentoItemPedidoDTO[];
  status: string;
  statusPagamento: string;
  tipoEntrega: string;
  valor: number;
  valorFrete: number;
}

export interface AcompanhamentoItemPedidoDTO {
  nome: string;
  quantidade: number;
  sabores: string[] | null; // ou outro tipo se tiver estrutura
  valor: number;
  imagem: string;
  pizza: boolean;
}