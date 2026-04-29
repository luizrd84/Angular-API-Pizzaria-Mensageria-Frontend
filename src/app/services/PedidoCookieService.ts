import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Injectable } from '@angular/core';
import { AcompanhamentoPedidoDTO } from '../models/AcompanhamentoPedidoDTO';


@Injectable({
  providedIn: 'root'
})
export class PedidoCookieService  {

    /* Salvar algo assim:
        [
            { "id": "abc123", "telefone": "48999999999" },
            { "id": "def456", "telefone": "48999999999" }
        ]
    */

    private apiUrl = 'http://localhost:8080';

    http = inject(HttpClient);

    adicionarPedidoAoCookie(id: string, telefone: string) {
        const nomeCookie = 'pedidos';

        let pedidos: any[] = [];

        const cookie = document.cookie
            .split('; ').find(row => row.startsWith(nomeCookie + '='));

        if (cookie) {
            try {
            pedidos = JSON.parse(decodeURIComponent(cookie.split('=')[1]));
            } catch {
            pedidos = [];
            }
        }

        // evita duplicado
        const jaExiste = pedidos.some(p => p.id === id);
        if (!jaExiste) {
            pedidos.push({ id, telefone, criadoEm: new Date().toISOString() });
        }

        // limita (ex: 10 pedidos)
        if (pedidos.length > 5) {
            pedidos.shift();
        }
        
        document.cookie = `${nomeCookie}=${encodeURIComponent(JSON.stringify(pedidos))}; path=/; max-age=${7 * 24 * 60 * 60}`;
    }

    getPedidosDoCookie(): any[] {
        const cookie = document.cookie
            .split('; ').find(row => row.startsWith('pedidos='));

        if (!cookie) return [];

        try {
            const parsed = JSON.parse(decodeURIComponent(cookie.split('=')[1]));
        
            return Array.isArray(parsed) ? parsed : [parsed];
        } catch {
            return [];
        }
    }   

    getPedidosDoCookieUltimas24horas(): any[] {
        const cookie = document.cookie
            .split('; ')
            .find(row => row.startsWith('pedidos='));

        if (!cookie) return [];

        try {
            const parsed = JSON.parse(decodeURIComponent(cookie.split('=')[1]));
            const pedidos = Array.isArray(parsed) ? parsed : [parsed];

            const agora = Date.now();
            const LIMITE_24H = 24 * 60 * 60 * 1000;

            return pedidos.filter(p => {
                if (!p.criadoEm) return false;

                const criado = new Date(p.criadoEm).getTime();
                return (agora - criado) <= LIMITE_24H;
            });

        } catch {
            return [];
        }
    }

    buscarMeusPedidos() {
        // const pedidos = this.getPedidosDoCookie();

        // return this.http.post( this.apiUrl + '/pedidos/meus-pedidos-cookie', pedidos);        
        const pedidos = this.getPedidosDoCookie();

        return this.http.post<AcompanhamentoPedidoDTO[]>(
            this.apiUrl + '/pedidos/meus-pedidos-cookie',
            pedidos
        ); 
    }


    /* USAR:

    constructor(private pedidoCookieService: PedidoCookieService) {}

    this.pedidoCookieService.adicionarPedidoAoCookie(id, telefone);

    this.pedidoCookieService.buscarMeusPedidos()
    .subscribe(res => {
        console.log(res);
    });

    */
}