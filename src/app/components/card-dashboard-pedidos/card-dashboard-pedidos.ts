import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PedidoDTO } from '../../models/PedidoDTO';
import { CurrencyPipe } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { DatePipe } from '@angular/common';
import { inject } from '@angular/core';
import { EntregaDTO } from '../../models/EntregaDTO';
import { PagamentoDTO } from '../../models/PagamentoDTO';
import { interval } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-card-dashboard-pedidos',
  imports: [FormsModule, CurrencyPipe, DatePipe],
  providers: [ DatePipe,
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],
  templateUrl: './card-dashboard-pedidos.html',
  styleUrl: './card-dashboard-pedidos.css',
})
export class CardDashboardPedidos {
  
  datePipe = inject(DatePipe);
  cdr = inject(ChangeDetectorRef);

  @Input() mostrarEntrega: boolean = true; //usar para escolher

  @Input() pedidos: PedidoDTO[] = [];
  @Input() pagamentosMap = new Map<string, PagamentoDTO>();
  @Input() entregasMap = new Map<string, EntregaDTO>();
  @Input() filtroNome: string = '';
 
  @Output() cancelarPedido = new EventEmitter<string>();
  @Output() aceitarPedido = new EventEmitter<string>();
  @Output() registrarPagamento = new EventEmitter<string>(); 
  @Output() marcarComoPronto = new EventEmitter<string>();
  @Output() registrarRetirada = new EventEmitter<string>();
  @Output() enviarParaEntrega = new EventEmitter<{pedidoId: string, motorista:string}>();
  @Output() finalizarEntrega = new EventEmitter<string>();
  @Output() emitirNotaFiscal = new EventEmitter<string>();


  nomeMotorista: string = "";
  
  ngOnInit() {
  
  }

  get pedidosFiltrados() {
    if (!this.filtroNome) return this.pedidos;
    
    return this.pedidos.filter(p => 
      p.cliente.toLowerCase().includes(this.filtroNome.toLowerCase())
    );
  }

  tempoDecorrido(data: string): string {
    const agora = new Date().getTime(); 
    const criado = new Date(data).getTime();
    const diffMin = Math.floor((agora - criado) / 60000); 
    if (diffMin < 1) 
      return 'agora'; 
    if (diffMin === 1) 
      return '1 minuto'; 
    if (diffMin < 60) 
      return `${diffMin} minutos`; 
    const horas = Math.floor(diffMin / 60); 
    if (horas === 1) 
      return '1 hora'; 
    
    return `${horas} horas;`
  }

  onEnviarParaEntrega(pedidoId: string) {
    if (!this.nomeMotorista || this.nomeMotorista.trim() === '') {
      alert('Informe o nome do motorista');
      console.log("mudar para modal");
      return;
    }

    if(this.nomeMotorista.length <= 3) {
      alert('Nome do motorista inválido');
      console.log("mudar para modal");
      return;
    }

    this.enviarParaEntrega.emit({
      pedidoId: pedidoId,
      motorista: this.nomeMotorista
    });

    this.nomeMotorista = "";
  }



}
