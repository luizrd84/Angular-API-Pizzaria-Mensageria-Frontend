export interface PagamentoDTO {
  id: string;
  pedidoId: string;
  momentoPagamento: string;
  valor: number;
  status: string;
  dataPagamento: string | null;
  formaPagamento: string;  
}

