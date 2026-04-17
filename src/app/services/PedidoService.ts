import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Injectable } from '@angular/core';
import { FinalizarPedidoDTO } from '../models/FinalizarPedidoDTO';
import { HttpHeaders } from '@angular/common/http';
import { of } from 'rxjs';
import { PagamentoDTO } from '../models/PagamentoDTO';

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
  
  efetivarPagamentoPixBackend(pagamentoDTO: PagamentoDTO, pagamentoId: string) {
    // const headers = new HttpHeaders({
    //   'Idempotency-Key': key
    // });
    return this.http.patch(this.apiUrl + '/pagamento/enviarPagamentoPix/' + pagamentoId , pagamentoDTO); 
      // { headers });    
  }

  efetivarPagamentoCartaoBackend(pagamentoDTO: PagamentoDTO, pagamentoId: string) {
    // const headers = new HttpHeaders({
      // 'Idempotency-Key': key
    // });
    return this.http.patch(this.apiUrl + '/pagamento/enviarPagamentoCartao/' + pagamentoId, pagamentoDTO);
      // { headers });    
  }

  informarPagamentoRetiradaBackend(pagamentoDTO: PagamentoDTO, pagamentoId: string) {
    // const headers = new HttpHeaders({
      // 'Idempotency-Key': key
    // });
    return this.http.patch(this.apiUrl + '/pagamento/informarPagamentoRetirada/' + pagamentoId, pagamentoDTO); 
      // { headers });    
  }

  gerarIdempotencyKey(): string {
    return crypto.randomUUID();
  }



}
