import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { inject } from '@angular/core';
import { WebsocketService } from '../../services/WebsocketService';
import { Sabor } from '../../models/Sabor';
import { NotificacaoService } from '../../services/NotificacaoService';
import { Notificacao } from '../../models/Notificacao';
import { PedidoCookieService } from '../../services/PedidoCookieService';
import { AsyncPipe } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-header',
  imports: [RouterLink, AsyncPipe],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {

  wsService = inject(WebsocketService);
  notificacaoService = inject(NotificacaoService);
  pedidoCookieService = inject(PedidoCookieService);
  cdr = inject(ChangeDetectorRef);

  ngOnInit() {   

    this.wsService.conectar();

    const pedidos = this.pedidoCookieService.getPedidosDoCookieUltimas24horas();

    pedidos.forEach(p => {      
      this.wsService.inscreverPedido(p.id, (notificacao: Notificacao) => {
        this.notificacaoService.adicionarNotificacao(notificacao);                
      });
    });


    //Buscar as notificações dos pedidos salvos
    this.notificacaoService.buscarNotificacoesPedidosSalvos()
    .subscribe((notificacoes: Notificacao[]) => {      
      this.notificacaoService.setNotificacoes(notificacoes);
      this.notificacaoService.atualizarContador();
      this.cdr.markForCheck();
    });

    
  }


}
