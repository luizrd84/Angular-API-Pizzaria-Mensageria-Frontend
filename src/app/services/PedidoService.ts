import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Injectable } from '@angular/core';
import { FinalizarPedidoDTO } from '../models/FinalizarPedidoDTO';
import { HttpHeaders } from '@angular/common/http';
import { of } from 'rxjs';
import { CriarPagamentoDTO } from '../models/CriarPagamentoDTO';
import { PedidoDTO } from '../models/PedidoDTO';

@Injectable({
  providedIn: 'root'
})
export class PedidoService  { 

  private apiUrl = 'http://localhost:8080';

  http = inject(HttpClient);

  enviarPedidoBackend(pedido: FinalizarPedidoDTO, key:string) {
    const headers = new HttpHeaders({
      'Idempotency-Key': key
    });

    return this.http.post<{ id: string }>(this.apiUrl + '/pedidos/novopedido',
      pedido, { headers } );
  }

  criarPagamentoBackend(pedidoId: string, key: string) {
    const headers = new HttpHeaders({
      'Idempotency-Key': key
    });
    return this.http.post(this.apiUrl + '/pagamento/criarPagamento', {pedidoId: pedidoId}, { headers });
  }
  
  efetivarPagamentoPixBackend(pagamentoDTO: CriarPagamentoDTO, pagamentoId: string) {
    return this.http.patch(this.apiUrl + '/pagamento/enviarPagamentoPix/' + pagamentoId , pagamentoDTO); 
  }

  efetivarPagamentoCartaoBackend(pagamentoDTO: CriarPagamentoDTO, pagamentoId: string) {
    return this.http.patch(this.apiUrl + '/pagamento/enviarPagamentoCartao/' + pagamentoId, pagamentoDTO);
  }

  informarPagamentoRetiradaBackend(pagamentoDTO: CriarPagamentoDTO, pagamentoId: string) {
    return this.http.patch(this.apiUrl + '/pagamento/informarPagamentoRetirada/' + pagamentoId, pagamentoDTO); 
  }

  gerarIdempotencyKey(): string {
    return crypto.randomUUID();
  }

  //PENDING
  getPedidosPendentesAceitacao() {
    return this.http.get<PedidoDTO[]>( this.apiUrl + '/pedidos/pendentesAceitacao');         
  }

  //PREPARING
  getPedidosPendentesCozinha() {
    return this.http.get<PedidoDTO[]>( this.apiUrl + '/pedidos/pendentesCozinha');         
  }
  
  //READY-RETIRADA
  getPedidosPendentesRetirada() {
    return this.http.get<PedidoDTO[]>( this.apiUrl + '/pedidos/pendentesRetirada');         
  }
    
  //READY-ENTREGA
  getPedidosPendentesEntrega() {
    return this.http.get<PedidoDTO[]>( this.apiUrl + '/pedidos/pendentesEntrega');         
  }
  
  //A-CAMINHO
  getPedidosEntregasACaminho() {
    return this.http.get<PedidoDTO[]>( this.apiUrl + '/pedidos/entregasACaminho');         
  }

  //CONCLUIDO-ENTREGA - concluidosEntregaHoje
  getPedidosConcluidosEntregaHoje() {
    return this.http.get<PedidoDTO[]>( this.apiUrl + '/pedidos/concluidosEntregaHoje');         
  }

  //CONCLUIDO-ENTREGA - concluidosEntrega7Dias
  getPedidosConcluidosEntrega7Dias() {
    return this.http.get<PedidoDTO[]>( this.apiUrl + '/pedidos/concluidosEntrega7Dias');         
  }
  
  //CONCLUIDO-RETIRADA - concluidosRetiradaHoje
  getPedidosConcluidosRetiradaHoje() {
    return this.http.get<PedidoDTO[]>( this.apiUrl + '/pedidos/concluidosRetiradaHoje');         
  }

  //CONCLUIDO-RETIRADA - concluidosRetirada7Dias
  getPedidosConcluidosRetirada7Dias() {
    return this.http.get<PedidoDTO[]>( this.apiUrl + '/pedidos/concluidosRetirada7Dias');         
  }

  //CANCELADOS HOJE
  getPedidosCanceladosHoje() {
    return this.http.get<PedidoDTO[]>( this.apiUrl + '/pedidos/cancelados');         
  }
  


  aceitarPedido(pedidoId: string) { 
    return this.http.post(this.apiUrl + '/pedidos/' + pedidoId + '/aceitarPedido', {} );
  }

  concluirPreparo(pedidoId: string) { 
    return this.http.post(this.apiUrl + '/pedidos/' + pedidoId + '/concluirPreparo', {} );
  }
  
  registrarRetirada(pedidoId: string) { 
    return this.http.post(this.apiUrl + '/entrega/' + pedidoId + '/registrarRetirada', {} );
  }

  iniciarEntrega(pedidoId: string, motorista: string) { 
    return this.http.post(this.apiUrl + '/entrega/iniciarEntrega', 
      {pedidoId: pedidoId, motorista: motorista } );
  }

  concluirEntrega(pedidoId: string) { 
    return this.http.post(this.apiUrl + '/entrega/' + pedidoId + '/concluirEntrega', {} );
  }

  cancelarPedido(pedidoId: string) {
    return this.http.post(this.apiUrl + '/pedidos/cancelarPedido/' + pedidoId, {} );
  }

  

}
