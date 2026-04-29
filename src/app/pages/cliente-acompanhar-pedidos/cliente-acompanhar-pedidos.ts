import { Component } from '@angular/core';
import { inject } from '@angular/core';
import { PedidoCookieService } from '../../services/PedidoCookieService';
import { AcompanhamentoPedidoDTO } from '../../models/AcompanhamentoPedidoDTO';
import { ChangeDetectorRef } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-cliente-acompanhar-pedidos',
  imports: [CurrencyPipe, DatePipe],
  providers: [ 
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],
  templateUrl: './cliente-acompanhar-pedidos.html',
  styleUrl: './cliente-acompanhar-pedidos.css',
})
export class ClienteAcompanharPedidos {

  cdr = inject(ChangeDetectorRef); 
  
  pedidoCookieService = inject(PedidoCookieService);

  pedidos: AcompanhamentoPedidoDTO[] = [];
  
  pedidoSelecionado: any = null;
  

  ngOnInit() {
    this.carregarPedidos();
    
  }

  abrirDetalhe(pedido: any) {
    this.pedidoSelecionado = pedido;
    document.body.style.overflow = 'hidden';
  }

  fecharModal() {
    this.pedidoSelecionado = null;
    document.body.style.overflow = 'auto';
  }


  salvarCookie() {
    //projetos abaixo não existem mais
    //this.pedidoCookieService.adicionarPedidoAoCookie("69e61c9fa2be758c70be3039", "(47)88884-4444");
    //this.pedidoCookieService.adicionarPedidoAoCookie("69e13ddc9c936592bb040a6c", "(47)99995-4002");
  }

  carregarCookie() {
    this.pedidoCookieService.getPedidosDoCookie()
    .forEach(p => console.log(p));
  }

  carregarPedidos() { 


    this.pedidoCookieService.buscarMeusPedidos()
      .subscribe((res: AcompanhamentoPedidoDTO[]) => {

        if (!res || res.length === 0) {
          console.log('Nenhum pedido encontrado');
          return;
        }        

        this.pedidos = res;
        this.cdr.markForCheck();
      });

  }

  limparCookie() {
    document.cookie = "pedidos=; path=/; max-age=0";
  }



}
