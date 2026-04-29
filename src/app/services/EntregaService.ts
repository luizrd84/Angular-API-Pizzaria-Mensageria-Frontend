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
import { EntregaDTO } from '../models/EntregaDTO';

@Injectable({
  providedIn: 'root'
})
export class EntregaService  { 

  private apiUrl = 'http://localhost:8080';

  http = inject(HttpClient);

  buscarListaEntregas(lista: BuscaPedidoIdDTO[]): Observable<EntregaDTO[]> {
    if(lista.length === 0) {
      return of([]);
    }

    return this.http.post<EntregaDTO[]>(
                   this.apiUrl + '/entrega/buscaListaEntregas',
                     lista
                  ); 

  }

    
}
