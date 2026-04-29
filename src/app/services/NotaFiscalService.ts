import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Injectable } from '@angular/core';
import { NotaFiscalDTO } from '../models/NotaFiscalDTO';


@Injectable({
  providedIn: 'root'
})
export class NotaFiscalService  { 

  private apiUrl = 'http://localhost:8080';

  http = inject(HttpClient);
  
  buscarNotaFiscal(pedidoId: string) { 
    return this.http.get<NotaFiscalDTO>(this.apiUrl + '/notas/' + 'buscarNotaFiscal/' + pedidoId);
  }
    
}
