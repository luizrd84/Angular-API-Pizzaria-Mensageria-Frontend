export interface Notificacao {
  id:string;
  pedidoId: string;
  telefone: string;
  titulo: string;
  mensagem: string;  
  mensagemLida: boolean;
  horario: string;

}