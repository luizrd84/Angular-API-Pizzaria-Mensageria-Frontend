export interface PedidoDTO {
  id: string;
  cliente: string;
  entrega: string;
  endereco: string | null;
  telefone: string;
  dataCriacao: string;
  status: string;
  itens: ItemPedidoDTO[];  
  valorFrete: number;
}

export interface ItemPedidoDTO {
  nome: string;
  quantidade: number;
  sabores: string[] | null;
  valor: number;
  imagem: string;
  pizza: boolean;  
}