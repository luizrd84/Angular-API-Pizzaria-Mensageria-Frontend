export interface CriarPagamentoDTO {
    pedidoId: string;    
    momentoPagamento: string; //PAGAMENTO-RETIRADA ou PAGAMENTO-ANTECIPADO
    formaPagamento: string; //DINHEIRO, PIX, CARTAO-CREDITO, CARTAO-DEBITO
    valor: number;
}