import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Notificacao } from '../models/Notificacao';
import { NgZone } from '@angular/core';
import { inject } from '@angular/core';
import { PedidoCookieService } from './PedidoCookieService';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { of } from 'rxjs';



@Injectable({
  providedIn: 'root'
})
export class NotificacaoService {

  private apiUrl = 'http://localhost:8080';

  private notificacoes: Notificacao[] = [];

  ngZone = inject(NgZone);
  pedidoCookieService = inject(PedidoCookieService);
  http = inject(HttpClient);


  private contadorSubject = new BehaviorSubject<number>(0);

  contador$ = this.contadorSubject.asObservable();

  adicionarNotificacao(msg: Notificacao) {
    const jaExiste = this.notificacoes.some(n => n.id === msg.id);

    if (!jaExiste) {
      this.notificacoes.push(msg);  
    }

    this.atualizarContador();    

  }

  atualizarContador() {
    const naoLidas = this.notificacoes.filter(n => !n.mensagemLida).length;
        
    this.contadorSubject.next(naoLidas);
  }

  buscarNotificacoesPedidosSalvos(): Observable<Notificacao[]> {
    const pedidos = this.pedidoCookieService.getPedidosDoCookieUltimas24horas();
    
    if(pedidos.length > 0) {

      return this.http.post<Notificacao[]>(
                this.apiUrl + '/notificacoes/notificacoes-cookie',
                pedidos
            ); 

    } else {
      return of([]);;
    }

  }

  marcarComoLida(index: number) {

    const id = this.notificacoes[index].id;

    this.http.patch(
      this.apiUrl + '/notificacoes/confirmarLeitura/' + id,
      {}, { responseType: 'text' } // primeiro parenteses = corpo vazio
    ).subscribe({
      next: () => {
        // sucesso
        this.notificacoes[index].mensagemLida = true;
        this.atualizarContador();
      },
      error: (err) => {
        console.error('Erro ao marcar como lida', err);
      }
    });

  }

  deletarNotificacao(index: number) {

    const id = this.notificacoes[index].id;

    this.http.delete(
      this.apiUrl + '/notificacoes/delete/' + id, { responseType: 'text' }      
    ).subscribe({
      next: () => {
        // sucesso
        this.notificacoes.splice(index, 1);
        this.contadorSubject.next(this.notificacoes.length);

        this.atualizarContador();
      },
      error: (err) => {
        console.error('Erro ao deletar notificação.', err);
      }
    });  
        
  }



  getNotificacoes() {
    return this.notificacoes;
  }

  setNotificacoes(notificacoes: Notificacao[]) {
    this.notificacoes = notificacoes;
  }
}