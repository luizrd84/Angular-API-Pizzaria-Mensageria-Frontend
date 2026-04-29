import { Injectable } from '@angular/core';

import SockJS from 'sockjs-client/dist/sockjs.min.js';

import { Client } from '@stomp/stompjs';
import { NgZone } from '@angular/core';
import { inject } from '@angular/core';


@Injectable({
  providedIn: 'root'
})
export class WebsocketService {
  private stompClient!: Client;
  private subscriptions: { pedidoId: string, callback: (msg: any) => void }[] = [];

  private pedidosInscritos = new Set<string>();

  ngZone = inject (NgZone);

  conectar() {
    this.stompClient = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      reconnectDelay: 5000
    });

    this.stompClient.onConnect = () => {
      console.log('WebSocket conectado');

      // 🔥 refaz todas as inscrições
      this.subscriptions.forEach(sub => {
        this.stompClient.subscribe(`/topic/pedidos/${sub.pedidoId}`, (message) => {

          this.ngZone.run(() => {
            sub.callback(JSON.parse(message.body));
          });


        });
      });
    };

    this.stompClient.activate();
  }

  inscreverPedido(pedidoId: string, callback: (msg: any) => void) {

    if (this.pedidosInscritos.has(pedidoId)) {
      return; // já inscrito
    }

    this.pedidosInscritos.add(pedidoId);
    
    // guarda para reconexão
    this.subscriptions.push({ pedidoId, callback });

    // se já estiver conectado, inscreve na hora
    if (this.stompClient && this.stompClient.connected) {
      this.stompClient.subscribe(`/topic/pedidos/${pedidoId}`, (message) => {
        
        this.ngZone.run(() => {
          callback(JSON.parse(message.body));
        });

      });
    }
  }
}