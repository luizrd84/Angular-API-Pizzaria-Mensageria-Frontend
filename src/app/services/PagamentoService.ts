import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Injectable } from '@angular/core';
import { FinalizarPedidoDTO } from '../models/FinalizarPedidoDTO';
import { HttpHeaders } from '@angular/common/http';
import { of } from 'rxjs';
import { CriarPagamentoDTO } from '../models/CriarPagamentoDTO';
import { BuscaPedidoIdDTO } from '../models/BuscaPedidoIdDTO';
import { PagamentoDTO } from '../models/PagamentoDTO';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PagamentoService  { 

  private apiUrl = 'http://localhost:8080';

  http = inject(HttpClient);

  buscarListaPagamentos(lista: BuscaPedidoIdDTO[]): Observable<PagamentoDTO[]> {
    if(lista.length === 0) {
      return of([]);
    }

    return this.http.post<PagamentoDTO[]>(
                   this.apiUrl + '/pagamento/buscaListaPagamentos',
                     lista
                  ); 

  }

  enviarPagamento(metodo:string, pagamento: CriarPagamentoDTO, key: string) {
    let path = "";

    if(metodo === "DINHEIRO") {
      path = "/pagamento/enviarPagamentoDinheiro/";
    } else if (metodo === "PIX") {
      path = "/pagamento/enviarPagamentoPix/";      
    } else if (metodo === "CARTAO-CREDITO") {
      path = "/pagamento/enviarPagamentoCartao/";
    } else if (metodo === "CARTAO-DEBITO") {
      path = "/pagamento/enviarPagamentoCartaoDebito/";
    } else {
      console.log("metodo pagamento inválido");
    }

    const headers = new HttpHeaders({
      'Idempotency-Key': key
    });
    return this.http.patch(this.apiUrl + path + pagamento.pedidoId, pagamento, { headers } );
  }


  gerarIdempotencyKey(): string {
    return crypto.randomUUID();
  }
    
}
