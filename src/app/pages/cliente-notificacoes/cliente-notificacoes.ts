import { Component } from '@angular/core';
import { inject } from '@angular/core';
import { NotificacaoService } from '../../services/NotificacaoService';
import { Notificacao } from '../../models/Notificacao';
import { ChangeDetectorRef } from '@angular/core';
import { NgClass } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-cliente-notificacoes',
  imports: [NgClass, DatePipe],
  templateUrl: './cliente-notificacoes.html',
  styleUrl: './cliente-notificacoes.css',
})
export class ClienteNotificacoes {

  notificacoes: Notificacao[] = [];

  notificacaoService = inject(NotificacaoService);
  cdr = inject(ChangeDetectorRef);


  ngOnInit() {
    
    this.notificacaoService.buscarNotificacoesPedidosSalvos()
    .subscribe((notificacoes: Notificacao[]) => {
      this.notificacoes = notificacoes;
      this.notificacaoService.setNotificacoes(notificacoes);

      this.notificacaoService.atualizarContador();

      this.cdr.markForCheck();
    });

  
    
  }

  marcarComoLida(index: number) {    
    this.notificacaoService.marcarComoLida(index);
  }

  deletarNotificacao(index: number) {    
    this.notificacaoService.deletarNotificacao(index);     
  }

  //html
  //<button (click)="marcarComoLida(i)">Lida</button>

}
