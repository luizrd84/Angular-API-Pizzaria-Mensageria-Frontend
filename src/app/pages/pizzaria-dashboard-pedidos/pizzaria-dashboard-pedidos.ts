import { Component, Input } from '@angular/core';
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
import { CardDashboardPedidos } from '../../components/card-dashboard-pedidos/card-dashboard-pedidos';
import { PedidoService } from '../../services/PedidoService';
import { BuscaPedidoIdDTO } from '../../models/BuscaPedidoIdDTO';
import { PagamentoService } from '../../services/PagamentoService';
import { EntregaService } from '../../services/EntregaService';
import { switchMap } from 'rxjs';
import { timer } from 'rxjs';
import { CriarPagamentoDTO } from '../../models/CriarPagamentoDTO';
import { NotaFiscalService } from '../../services/NotaFiscalService';
import { ProdutoService } from '../../services/ProdutoService';
import { signal } from '@angular/core';
import { ProdutoPizza } from '../../models/ProdutoPizza';
import { ProdutoDemais } from '../../models/ProdutoDemais';
import { Sabor } from '../../models/Sabor';
import { ExibirNotaFiscal } from '../../components/exibir-nota-fiscal/exibir-nota-fiscal';
import { NotaFiscalDTO } from '../../models/NotaFiscalDTO';



@Component({
  selector: 'app-pizzaria-dashboard-pedidos',  
  imports: [FormsModule, CardDashboardPedidos, ExibirNotaFiscal, CurrencyPipe],
  providers: [ DatePipe,
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],
  templateUrl: './pizzaria-dashboard-pedidos.html',
  styleUrl: './pizzaria-dashboard-pedidos.css',
})
export class PizzariaDashboardPedidos {

  datePipe = inject(DatePipe);
  cdr = inject(ChangeDetectorRef);
  pedidoService = inject(PedidoService);
  pagamentoService = inject(PagamentoService);
  entregaService = inject(EntregaService);
  notaFiscalService = inject(NotaFiscalService);
  produtoService = inject(ProdutoService);

  exibirModalNotaFiscal = false;

  dataPedidos: string = "hoje";  
  //PREPARING
  dataPedidosPreparing: string = "hoje";  
  //READY-RETIRADA
  dataPedidosReadyRetirada: string = "hoje";  
  //READY-ENTREGA
  dataPedidosReadyEntrega: string = "hoje";
  //A-CAMINHO
  dataPedidosACaminho: string = "hoje";  
  //CONCLUIDO-ENTREGA 
  dataPedidosConcluidoEntrega: string = "hoje";    
  //CONCLUIDO-RETIRADA 
  dataPedidosConcluidoRetirada: string = "hoje";  

  //PENDING                                            
  pedidos: PedidoDTO[] = [];
  pedidosAnteriores: PedidoDTO[] = [];
  pagamentosMap = new Map<string, PagamentoDTO>();
  entregasMap = new Map<string, EntregaDTO>();

  //PREPARING
  pedidosPreparing: PedidoDTO[] = [];
  pedidosAnterioresPreparing: PedidoDTO[] = [];

  //READY-RETIRADA
  pedidosReadyRetirada: PedidoDTO[] = [];
  pedidosAnterioresReadyRetirada: PedidoDTO[] = [];

  //READY-ENTREGA
  pedidosReadyEntrega: PedidoDTO[] = [];
  pedidosAnterioresReadyEntrega: PedidoDTO[] = [];

  //A-CAMINHO
  pedidosACaminho: PedidoDTO[] = [];
  pedidosAnterioresACaminho: PedidoDTO[] = [];

  //CONCLUIDO-ENTREGA 
  pedidosConcluidosEntregaHoje: PedidoDTO[] = []; //Busca separada
  pedidosAnterioresConcluidosEntrega7Dias: PedidoDTO[] = []; //Busca separada
    
  //CONCLUIDO-RETIRADA 
  pedidosConcluidosRetiradaHoje: PedidoDTO[] = []; //Busca separada
  pedidosAnterioresConcluidosRetirada7Dias: PedidoDTO[] = []; //Busca separada

  //CANCELADOS
  pedidosCanceladosHoje: PedidoDTO[] = []; //Busca separada

  produtosPizzasMap = signal<Map<string, ProdutoPizza>>(new Map());
  produtosDemaisMap = signal<Map<string, ProdutoDemais>>(new Map());  
  saboresMap = signal<Map<string, Sabor>>(new Map());
  notaFiscal!: NotaFiscalDTO;

  //Contadores de vendas
  pedidosContador: number = 0;
  pedidosCanceladosContador: number = 0;
  pedidosNaoFinalizados: number = 0;
  bebidasContador: number = 0;
  pizzasContador: number = 0;
  entregasContador: number = 0;
  retiradasContador: number = 0;
  valorFretesContador: number = 0;
  valorBebidasContador: number = 0;
  valorPizzasContador: number = 0;

  filtrarPorNome:string = '';
    

  ngOnInit() {
    interval(60000).subscribe(() => {      
      //Usado para atualizar o tempo do pedido
      this.cdr.markForCheck();
    });

    this.carregarListas();
    
  }

  carregarProdutosESabores() {
     this.produtoService.buscarSabores().subscribe(sabores => {    
      const mapa = new Map(
        sabores.map(s => [s.id!, s])       

      );      
      this.saboresMap.set(mapa);
      
    });

    this.produtoService.buscarProdutosPizzas().subscribe(produtosPizzas => {
      const mapa = new Map(
        produtosPizzas.map(p => [p.id, p])
      );      
      this.produtosPizzasMap.set(mapa);      
    });

    this.produtoService.buscarProdutosDemais().subscribe(produtosDemais => {
      const mapa = new Map(
        produtosDemais.map(p => [p.id, p])
      );            
      this.produtosDemaisMap.set(mapa);      
    });
  }

  carregarListas() {
    this.pagamentosMap = new Map();
    this.entregasMap = new Map();
     
    //PENDING
    this.pedidoService.getPedidosPendentesAceitacao().subscribe(pedidos => {
      const agora = Date.now();
      const limite = 24 * 60 * 60 * 1000; // 24h em ms

      this.pedidos = pedidos.filter(p => {
        const data = new Date(p.dataCriacao).getTime();
        return (agora - data) <= limite;
      });

      this.pedidosAnteriores = pedidos.filter(p => {
        const data = new Date(p.dataCriacao).getTime();
        return (agora - data) > limite;
      });

      
      //Buscando a lista de pagamentos
      const listaPagamentosPendentes: BuscaPedidoIdDTO[] =
        [...this.pedidos, ...this.pedidosAnteriores]
          .map(p => ({ pedidoId: p.id }));

      this.pagamentoService.buscarListaPagamentos(listaPagamentosPendentes)
        .subscribe((pagamentos: PagamentoDTO[]) => {

          const novosEntries: [string, PagamentoDTO][] =
            pagamentos.map(p => [p.pedidoId, p]);

          this.pagamentosMap = new Map([
            ...this.pagamentosMap,
            ...novosEntries
          ]);
          
          this.cdr.markForCheck();          
        });

      //Buscando a lista de entregas
      const listaEntregasPendentes: BuscaPedidoIdDTO[] =
      [...this.pedidos, ...this.pedidosAnteriores]
        .filter(p =>          
          p.status === 'READY-RETIRADA' ||
          p.status === 'READY-ENTREGA' ||
          p.status === 'A-CAMINHO' ||
          p.status === 'CONCLUIDO-ENTREGA' ||
          p.status === 'CONCLUIDO-RETIRADA'
        )
        .map(p => ({ pedidoId: p.id }));

      this.entregaService.buscarListaEntregas(listaEntregasPendentes)
        .subscribe((entregas: EntregaDTO[]) => {

          const novosEntries: [string, EntregaDTO][] =
            entregas.map(p => [p.pedidoId, p]);

          this.entregasMap = new Map([
            ...this.entregasMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      // this.cdr.markForCheck();
    });


    //PREPARING
    this.pedidoService.getPedidosPendentesCozinha().subscribe(pedidos => {
      const agora = Date.now();
      const limite = 24 * 60 * 60 * 1000; // 24h em ms

      this.pedidosPreparing = pedidos.filter(p => {
        const data = new Date(p.dataCriacao).getTime();
        return (agora - data) <= limite;
      });

      this.pedidosAnterioresPreparing = pedidos.filter(p => {
        const data = new Date(p.dataCriacao).getTime();
        return (agora - data) > limite;
      });

      
      //Buscando a lista de pagamentos
      const listaPagamentosPreparing: BuscaPedidoIdDTO[] =
        [...this.pedidosPreparing, ...this.pedidosAnterioresPreparing]
          .map(p => ({ pedidoId: p.id }));

      this.pagamentoService.buscarListaPagamentos(listaPagamentosPreparing)
        .subscribe((pagamentos: PagamentoDTO[]) => {

          const novosEntries: [string, PagamentoDTO][] =
            pagamentos.map(p => [p.pedidoId, p]);

          this.pagamentosMap = new Map([
            ...this.pagamentosMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      //Buscando a lista de entregas
      const listaEntregasPreparing: BuscaPedidoIdDTO[] =
      [...this.pedidosPreparing, ...this.pedidosAnterioresPreparing]
        .filter(p =>          
          p.status === 'READY-RETIRADA' ||
          p.status === 'READY-ENTREGA' ||
          p.status === 'A-CAMINHO' ||
          p.status === 'CONCLUIDO-ENTREGA' ||
          p.status === 'CONCLUIDO-RETIRADA'
        )
        .map(p => ({ pedidoId: p.id }));

      this.entregaService.buscarListaEntregas(listaEntregasPreparing)
        .subscribe((entregas: EntregaDTO[]) => {
          
          const novosEntries: [string, EntregaDTO][] =
            entregas.map(p => [p.pedidoId, p]);

          this.entregasMap = new Map([
            ...this.entregasMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      // this.cdr.markForCheck();
    });
    

    //READY-RETIRADA
    this.pedidoService.getPedidosPendentesRetirada().subscribe(pedidos => {
      const agora = Date.now();
      const limite = 24 * 60 * 60 * 1000; // 24h em ms

      this.pedidosReadyRetirada = pedidos.filter(p => {
        const data = new Date(p.dataCriacao).getTime();
        return (agora - data) <= limite;
      });

      this.pedidosAnterioresReadyRetirada = pedidos.filter(p => {
        const data = new Date(p.dataCriacao).getTime();
        return (agora - data) > limite;
      });

      
      //Buscando a lista de pagamentos
      const listaPagamentosReadyRetirada: BuscaPedidoIdDTO[] =
        [...this.pedidosReadyRetirada, ...this.pedidosAnterioresReadyRetirada]
          .map(p => ({ pedidoId: p.id }));

      this.pagamentoService.buscarListaPagamentos(listaPagamentosReadyRetirada)
        .subscribe((pagamentos: PagamentoDTO[]) => {

          const novosEntries: [string, PagamentoDTO][] =
            pagamentos.map(p => [p.pedidoId, p]);

          this.pagamentosMap = new Map([
            ...this.pagamentosMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      //Buscando a lista de entregas
      const listaEntregasReadyRetirada: BuscaPedidoIdDTO[] =
      [...this.pedidosReadyRetirada, ...this.pedidosAnterioresReadyRetirada]
        .filter(p =>          
          p.status === 'READY-RETIRADA' ||
          p.status === 'READY-ENTREGA' ||
          p.status === 'A-CAMINHO' ||
          p.status === 'CONCLUIDO-ENTREGA' ||
          p.status === 'CONCLUIDO-RETIRADA'
        )
        .map(p => ({ pedidoId: p.id }));

      this.entregaService.buscarListaEntregas(listaEntregasReadyRetirada)
        .subscribe((entregas: EntregaDTO[]) => {
          
          const novosEntries: [string, EntregaDTO][] =
            entregas.map(p => [p.pedidoId, p]);

          this.entregasMap = new Map([
            ...this.entregasMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      // this.cdr.markForCheck();
    });
    

    //READY-ENTREGA    
    this.pedidoService.getPedidosPendentesEntrega().subscribe(pedidos => {
      const agora = Date.now();
      const limite = 24 * 60 * 60 * 1000; // 24h em ms

      this.pedidosReadyEntrega = pedidos.filter(p => {
        const data = new Date(p.dataCriacao).getTime();
        return (agora - data) <= limite;
      });

      this.pedidosAnterioresReadyEntrega = pedidos.filter(p => {
        const data = new Date(p.dataCriacao).getTime();
        return (agora - data) > limite;
      });

      
      //Buscando a lista de pagamentos
      const listaPagamentosReadyEntrega: BuscaPedidoIdDTO[] =
        [...this.pedidosReadyEntrega, ...this.pedidosAnterioresReadyEntrega]
          .map(p => ({ pedidoId: p.id }));

      this.pagamentoService.buscarListaPagamentos(listaPagamentosReadyEntrega)
        .subscribe((pagamentos: PagamentoDTO[]) => {

          const novosEntries: [string, PagamentoDTO][] =
            pagamentos.map(p => [p.pedidoId, p]);

          this.pagamentosMap = new Map([
            ...this.pagamentosMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      //Buscando a lista de entregas
      const listaEntregasReadyEntrega: BuscaPedidoIdDTO[] =
      [...this.pedidosReadyEntrega, ...this.pedidosAnterioresReadyEntrega]
        .filter(p =>          
          p.status === 'READY-RETIRADA' ||
          p.status === 'READY-ENTREGA' ||
          p.status === 'A-CAMINHO' ||
          p.status === 'CONCLUIDO-ENTREGA' ||
          p.status === 'CONCLUIDO-RETIRADA'
        )
        .map(p => ({ pedidoId: p.id }));

      this.entregaService.buscarListaEntregas(listaEntregasReadyEntrega)
        .subscribe((entregas: EntregaDTO[]) => {
          
          const novosEntries: [string, EntregaDTO][] =
            entregas.map(p => [p.pedidoId, p]);

          this.entregasMap = new Map([
            ...this.entregasMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });
      // this.cdr.markForCheck();
    });
    

    //A-CAMINHO    
    this.pedidoService.getPedidosEntregasACaminho().subscribe(pedidos => {
      const agora = Date.now();
      const limite = 24 * 60 * 60 * 1000; // 24h em ms

      this.pedidosACaminho = pedidos.filter(p => {
        const data = new Date(p.dataCriacao).getTime();
        return (agora - data) <= limite;
      });

      this.pedidosAnterioresACaminho = pedidos.filter(p => {
        const data = new Date(p.dataCriacao).getTime();
        return (agora - data) > limite;
      });

      
      //Buscando a lista de pagamentos
      const listaPedidosACaminho: BuscaPedidoIdDTO[] =
        [...this.pedidosACaminho, ...this.pedidosAnterioresACaminho]
          .map(p => ({ pedidoId: p.id }));

      this.pagamentoService.buscarListaPagamentos(listaPedidosACaminho)
        .subscribe((pagamentos: PagamentoDTO[]) => {

          const novosEntries: [string, PagamentoDTO][] =
            pagamentos.map(p => [p.pedidoId, p]);

          this.pagamentosMap = new Map([
            ...this.pagamentosMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      //Buscando a lista de entregas
      const listaPedidosEntregasACaminho: BuscaPedidoIdDTO[] =
      [...this.pedidosACaminho, ...this.pedidosAnterioresACaminho]
        .filter(p =>          
          p.status === 'READY-RETIRADA' ||
          p.status === 'READY-ENTREGA' ||
          p.status === 'A-CAMINHO' ||
          p.status === 'CONCLUIDO-ENTREGA' ||
          p.status === 'CONCLUIDO-RETIRADA'
        )
        .map(p => ({ pedidoId: p.id }));

      this.entregaService.buscarListaEntregas(listaPedidosEntregasACaminho)
        .subscribe((entregas: EntregaDTO[]) => {
          
          const novosEntries: [string, EntregaDTO][] =
            entregas.map(p => [p.pedidoId, p]);

          this.entregasMap = new Map([
            ...this.entregasMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      // this.cdr.markForCheck();
    });
    

    //CONCLUIDO-ENTREGA - concluidosEntregaHoje
    this.pedidoService.getPedidosConcluidosEntregaHoje().subscribe(pedidos => {
      this.pedidosConcluidosEntregaHoje = pedidos;
      
      //Buscando a lista de pagamentos
      const listaPagamentosConcluidosEntregaHoje: BuscaPedidoIdDTO[] =
        [...this.pedidosConcluidosEntregaHoje]
          .map(p => ({ pedidoId: p.id }));

      this.pagamentoService.buscarListaPagamentos(listaPagamentosConcluidosEntregaHoje)
        .subscribe((pagamentos: PagamentoDTO[]) => {

          const novosEntries: [string, PagamentoDTO][] =
            pagamentos.map(p => [p.pedidoId, p]);

          this.pagamentosMap = new Map([
            ...this.pagamentosMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      //Buscando a lista de entregas
      const listaEntregasConcluidosEntregaHoje: BuscaPedidoIdDTO[] =
      [...this.pedidosConcluidosEntregaHoje]
        .filter(p =>          
          p.status === 'READY-RETIRADA' ||
          p.status === 'READY-ENTREGA' ||
          p.status === 'A-CAMINHO' ||
          p.status === 'CONCLUIDO-ENTREGA' ||
          p.status === 'CONCLUIDO-RETIRADA'
        )
        .map(p => ({ pedidoId: p.id }));

      this.entregaService.buscarListaEntregas(listaEntregasConcluidosEntregaHoje)
        .subscribe((entregas: EntregaDTO[]) => {
          
          const novosEntries: [string, EntregaDTO][] =
            entregas.map(p => [p.pedidoId, p]);

          this.entregasMap = new Map([
            ...this.entregasMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      // this.cdr.markForCheck();
    });
    
    
    //CONCLUIDO-ENTREGA - concluidosEntrega7Dias
    this.pedidoService.getPedidosConcluidosEntrega7Dias().subscribe(pedidos => {
      this.pedidosAnterioresConcluidosEntrega7Dias = pedidos;
      
      //Buscando a lista de pagamentos
      const listaPagamentosConcluidosEntrega7Dias: BuscaPedidoIdDTO[] =
        [...this.pedidosAnterioresConcluidosEntrega7Dias]
          .map(p => ({ pedidoId: p.id }));

      this.pagamentoService.buscarListaPagamentos(listaPagamentosConcluidosEntrega7Dias)
        .subscribe((pagamentos: PagamentoDTO[]) => {

          const novosEntries: [string, PagamentoDTO][] =
            pagamentos.map(p => [p.pedidoId, p]);

          this.pagamentosMap = new Map([
            ...this.pagamentosMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      //Buscando a lista de entregas
      const listaEntregasConcluidosEntrega7Dias: BuscaPedidoIdDTO[] =
      [...this.pedidosAnterioresConcluidosEntrega7Dias]
        .filter(p =>          
          p.status === 'READY-RETIRADA' ||
          p.status === 'READY-ENTREGA' ||
          p.status === 'A-CAMINHO' ||
          p.status === 'CONCLUIDO-ENTREGA' ||
          p.status === 'CONCLUIDO-RETIRADA'
        )
        .map(p => ({ pedidoId: p.id }));

      this.entregaService.buscarListaEntregas(listaEntregasConcluidosEntrega7Dias)
        .subscribe((entregas: EntregaDTO[]) => {
          
          const novosEntries: [string, EntregaDTO][] =
            entregas.map(p => [p.pedidoId, p]);

          this.entregasMap = new Map([
            ...this.entregasMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      // this.cdr.markForCheck();
    });


    //CONCLUIDO-RETIRADA - concluidosRetiradaHoje
    this.pedidoService.getPedidosConcluidosRetiradaHoje().subscribe(pedidos => {
      this.pedidosConcluidosRetiradaHoje = pedidos;
      
      //Buscando a lista de pagamentos
      const listaPagamentosConcluidosRetiradaHoje: BuscaPedidoIdDTO[] =
        [...this.pedidosConcluidosRetiradaHoje]
          .map(p => ({ pedidoId: p.id }));

      this.pagamentoService.buscarListaPagamentos(listaPagamentosConcluidosRetiradaHoje)
        .subscribe((pagamentos: PagamentoDTO[]) => {

          const novosEntries: [string, PagamentoDTO][] =
            pagamentos.map(p => [p.pedidoId, p]);

          this.pagamentosMap = new Map([
            ...this.pagamentosMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      //Buscando a lista de entregas
      const listaEntregaConcluidosRetiradaHoje: BuscaPedidoIdDTO[] =
      [...this.pedidosConcluidosEntregaHoje]
        .filter(p =>          
          p.status === 'READY-RETIRADA' ||
          p.status === 'READY-ENTREGA' ||
          p.status === 'A-CAMINHO' ||
          p.status === 'CONCLUIDO-ENTREGA' ||
          p.status === 'CONCLUIDO-RETIRADA'
        )
        .map(p => ({ pedidoId: p.id }));

      this.entregaService.buscarListaEntregas(listaEntregaConcluidosRetiradaHoje)
        .subscribe((entregas: EntregaDTO[]) => {
          
          const novosEntries: [string, EntregaDTO][] =
            entregas.map(p => [p.pedidoId, p]);

          this.entregasMap = new Map([
            ...this.entregasMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      // this.cdr.markForCheck();
    });



    //CONCLUIDO-RETIRADA - concluidosRetirada7Dias
    this.pedidoService.getPedidosConcluidosRetirada7Dias().subscribe(pedidos => {
      this.pedidosAnterioresConcluidosRetirada7Dias = pedidos;
      
      //Buscando a lista de pagamentos
      const listaPagamentosConcluidosRetirada7Dias: BuscaPedidoIdDTO[] =
        [...this.pedidosAnterioresConcluidosRetirada7Dias]
          .map(p => ({ pedidoId: p.id }));

      this.pagamentoService.buscarListaPagamentos(listaPagamentosConcluidosRetirada7Dias)
        .subscribe((pagamentos: PagamentoDTO[]) => {

          const novosEntries: [string, PagamentoDTO][] =
            pagamentos.map(p => [p.pedidoId, p]);

          this.pagamentosMap = new Map([
            ...this.pagamentosMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      //Buscando a lista de entregas
      const listaEntregasConcluidosRetirada7Dias: BuscaPedidoIdDTO[] =
      [...this.pedidosAnterioresConcluidosRetirada7Dias]
        .filter(p =>          
          p.status === 'READY-RETIRADA' ||
          p.status === 'READY-ENTREGA' ||
          p.status === 'A-CAMINHO' ||
          p.status === 'CONCLUIDO-ENTREGA' ||
          p.status === 'CONCLUIDO-RETIRADA'
        )
        .map(p => ({ pedidoId: p.id }));

      this.entregaService.buscarListaEntregas(listaEntregasConcluidosRetirada7Dias)
        .subscribe((entregas: EntregaDTO[]) => {
          
          const novosEntries: [string, EntregaDTO][] =
            entregas.map(p => [p.pedidoId, p]);

          this.entregasMap = new Map([
            ...this.entregasMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      // this.cdr.markForCheck();
    });  

    //CANCELADOS - HOJE
    this.pedidoService.getPedidosCanceladosHoje().subscribe(pedidos => {
      this.pedidosCanceladosHoje = pedidos;
      
      //Buscando a lista de pagamentos
      const listaPagamentosCanceladosHoje: BuscaPedidoIdDTO[] =
        [...this.pedidosCanceladosHoje]
          .map(p => ({ pedidoId: p.id }));

      this.pagamentoService.buscarListaPagamentos(listaPagamentosCanceladosHoje)
        .subscribe((pagamentos: PagamentoDTO[]) => {

          const novosEntries: [string, PagamentoDTO][] =
            pagamentos.map(p => [p.pedidoId, p]);

          this.pagamentosMap = new Map([
            ...this.pagamentosMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      //Buscando a lista de entregas
      const listaEntregaCanceladosHoje: BuscaPedidoIdDTO[] =
      [...this.pedidosCanceladosHoje]
        .filter(p =>          
          p.status === 'PEDIDO-CANCELADO'
        )
        .map(p => ({ pedidoId: p.id }));

      this.entregaService.buscarListaEntregas(listaEntregaCanceladosHoje)
        .subscribe((entregas: EntregaDTO[]) => {
          
          const novosEntries: [string, EntregaDTO][] =
            entregas.map(p => [p.pedidoId, p]);

          this.entregasMap = new Map([
            ...this.entregasMap,
            ...novosEntries
          ]);

          this.cdr.markForCheck();          
        });

      // this.cdr.markForCheck();
    });

    
    this.atualizarContadores();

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

  cancelarPedido(id: string) {
    this.pedidoService.cancelarPedido(id).pipe(  
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {
        this.carregarListas();        
        this.cdr.markForCheck(); 
      },
      error: (err) => console.error(err)
    });

  }

  aceitarPedido(id: string) {
    this.pedidoService.aceitarPedido(id).pipe(  
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {
        this.carregarListas();        
        this.cdr.markForCheck(); 
      },
      error: (err) => console.error(err)
    });
  } 

  registrarPagamento(id: string) {
    
    const pagamento: CriarPagamentoDTO = {      
      pedidoId: this.pagamentosMap.get(id)?.pedidoId!,
      valor: this.pagamentosMap.get(id)?.valor!,
      momentoPagamento: this.pagamentosMap.get(id)?.momentoPagamento!,
      formaPagamento: this.pagamentosMap.get(id)?.formaPagamento!,
    }

    this.pagamentoService.enviarPagamento(pagamento.formaPagamento, pagamento, 
      this.pagamentoService.gerarIdempotencyKey()
    ).pipe(  
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {
        this.carregarListas();        
        this.cdr.markForCheck(); 
      },
      error: (err) => console.error(err)
    });

  }

  marcarComoPronto(id: string) {
    this.pedidoService.concluirPreparo(id).pipe(  
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {
        this.carregarListas();        
        this.cdr.markForCheck(); 
      },
      error: (err) => console.error(err)
    });
  }

  registrarRetirada(id: string) {
    this.pedidoService.registrarRetirada(id).pipe(  
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {
        this.carregarListas();        
        this.cdr.markForCheck(); 
      },
      error: (err) => console.error(err)
    });
  }
  
  enviarParaEntrega(event: {pedidoId: string, motorista: string}) {
    this.pedidoService.iniciarEntrega(event.pedidoId, event.motorista).pipe(  
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {
        this.carregarListas(); 
               
        this.cdr.markForCheck(); 
      },
      error: (err) => console.error(err)
    });
  }

  finalizarEntrega(id: string) {
    this.pedidoService.concluirEntrega(id).pipe(  
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {
        this.carregarListas();        
        this.cdr.markForCheck(); 
      },
      error: (err) => console.error(err)
    });
  }

  emitirNotaFiscal(id: string) {

    this.notaFiscalService.buscarNotaFiscal(id).pipe().subscribe({
      next: (nota) => {
        this.notaFiscal = nota;        
        this.carregarProdutosESabores();

        this.exibirModalNotaFiscal = true;  
        this.cdr.markForCheck();
      },
      error: (err) => console.error(err)
    });


  }

  fecharModalNotaFiscal() {
    this.exibirModalNotaFiscal = false;
  }

  atualizarContadores() {
    this.pedidosContador = 0;
    this.pedidosCanceladosContador = 0;
    this.pedidosNaoFinalizados = 0;
    this.bebidasContador = 0;
    this.pizzasContador = 0;
    this.entregasContador = 0;
    this.retiradasContador = 0;
    this.valorFretesContador = 0;
    this.valorBebidasContador = 0;
    this.valorPizzasContador = 0;

    setTimeout(() => {
      this.processarListaContadores(this.pedidos);
      this.processarListaContadores(this.pedidosPreparing);
      this.processarListaContadores(this.pedidosReadyRetirada);                                     
      this.processarListaContadores(this.pedidosReadyEntrega);
      this.processarListaContadores(this.pedidosACaminho);
      this.processarListaContadores(this.pedidosConcluidosEntregaHoje);
      this.processarListaContadores(this.pedidosConcluidosRetiradaHoje);
      this.processarListaContadores(this.pedidosCanceladosHoje);

      this.cdr.markForCheck();
    }, 1300);
  }

  processarListaContadores(pedidos: PedidoDTO[]) {
    pedidos.forEach((p) => {      
      if(p.status === "PEDIDO-CANCELADO") {
        this.pedidosCanceladosContador++;
        return;
      }
      this.pedidosContador++;   

      if(p.status !== 'CONCLUIDO-ENTREGA' && p.status !== 'CONCLUIDO-RETIRADA') {
        this.pedidosNaoFinalizados++;
      }
      if(p.entrega === "endereco") {
        this.entregasContador++
        this.valorFretesContador += p.valorFrete;
      } else if (p.entrega === "retirada") {
        this.retiradasContador++;
      }

      p.itens.forEach((i) => {
        if(i.pizza) {
          this.pizzasContador += i.quantidade;
          this.valorPizzasContador += i.valor * i.quantidade;
        } else {
          this.bebidasContador += i.quantidade;
          this.valorBebidasContador += i.valor * i.quantidade;
        }
      });
    }); 
  }



}
