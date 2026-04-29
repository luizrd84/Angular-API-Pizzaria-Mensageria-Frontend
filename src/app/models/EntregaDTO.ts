export interface EntregaDTO {
  id: string;
  pedidoId: string;
  telefone: string;
  motorista: string | null;
  horarioCriacao: string;
  horarioSaida: string | null;
  horarioEntrega: string | null;   
}

