import { Component, EventEmitter, Output, Input} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { CarrinhoPizza } from '../../models/CarrinhoPizza';
import { ProdutoDemais } from '../../models/ProdutoDemais';
import { FinalizarPedidoDTO } from '../../models/FinalizarPedidoDTO';
import { ItemPedidoDTO } from '../../models/FinalizarPedidoDTO';
import { PedidoService } from '../../services/PedidoService';
import { inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { ChangeDetectorRef } from '@angular/core';
import { throwError } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { CriarPagamentoDTO } from '../../models/CriarPagamentoDTO';
import { PedidoCookieService } from '../../services/PedidoCookieService';
import { WebsocketService } from '../../services/WebsocketService';
import { Notificacao } from '../../models/Notificacao';
import { NotificacaoService } from '../../services/NotificacaoService';

@Component({
  selector: 'app-finalizar-pedido',
  imports: [FormsModule, CurrencyPipe],
  providers: [
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],
  templateUrl: './finalizar-pedido.html',
  styleUrl: './finalizar-pedido.css',
})
export class FinalizarPedido { 

  pedidoService = inject(PedidoService);
  cdr = inject(ChangeDetectorRef);
  pedidoCookieService = inject(PedidoCookieService);
  wsService = inject (WebsocketService);
  notificacaoService = inject(NotificacaoService);

  @Input() valorProdutos: number = 0;
  valorTotal: number = 0;

  tipoEntrega: string = '';
  nome: string = '';
  telefone: string = '';
  cep: string = '';
  endereco: string = '';
  valorFrete: number = 0;
  numeroCartao: string = '';
  idempotencyKey: string = '';

  momentoPagamento: string = "";
  formaPagamentoAntecipada: string = "";
  formaPagamentoRetirada: string = '';

  mostrarPainel1EntregaOuRetirada: boolean = true;
  mostrarPainel2Frete: boolean = false;
  mostrarPainel3DadosPessoais: boolean = false;
  mostrarPainel4PagarAgoraOuRetirada: boolean = false;
  mostrarPainel5PagarAgoraCartaoOuPix: boolean = false;
  mostrarPainel6PagarCartao: boolean = false;
  mostrarPainel7PagarPix: boolean = false;
  mostrarPainel8FormaPagamentoRetirada: boolean = false;
  mostrarPainel9PedidoRealizadoSemPagamento: boolean = false;
  mostrarPainel10PagamentoEfetuado: boolean = false;
  mostrarPainel11ErroPedido: boolean = false;

  @Output() fecharModalFinalizarPedido = new EventEmitter<string>();
  @Input() carrinhoPizzas: CarrinhoPizza[] = [];
  @Input() carrinhoDemais: ProdutoDemais[] = [];

  @Output() 
  emitirAlerta = new EventEmitter<string>();

  isLoading: boolean = false;

  ngOnInit() {
    document.body.style.overflow = 'hidden';
    this.valorTotal = this.valorFrete + this.valorProdutos;
  }

  ngOnDestroy() {
    document.body.style.overflow = 'auto';
  }

  onfecharModalFinalizarPedido(acao: string) {    
    this.fecharModalFinalizarPedido.emit(acao);
  }

  selecionarTipoEntrega() {    

    if(this.tipoEntrega === 'endereco') {
      this.mostrarPainel1EntregaOuRetirada = false;
      this.mostrarPainel2Frete = true;
    } else if (this.tipoEntrega === 'retirada') {
      this.mostrarPainel1EntregaOuRetirada = false;
      this.mostrarPainel3DadosPessoais = true;
    } else {
      this.onEmitirAlerta("Escolha uma das opções.");  
      return;
    }       
    this.idempotencyKey = this.pedidoService.gerarIdempotencyKey();
  }

  calcularFrete() {    

    if(!this.isCepValido()) {
      this.onEmitirAlerta("CEP inválido. Digite novamente");  
      return;
    }
    if(this.endereco.length < 5) {
      this.onEmitirAlerta("Endereço inválido. Digite novamente");  
      return;
    }   
    this.valorFrete = 20.00;
    this.valorTotal = this.valorProdutos + this.valorFrete;
    
    this.mostrarPainel3DadosPessoais = true; 
  }

  formatarCep() {  
    let valor = this.cep.replace(/\D/g, '');
    // limita a 8 dígitos
    valor = valor.substring(0, 8);
    // aplica máscara
    if (valor.length > 5) {
      this.cep = valor.replace(/(\d{5})(\d+)/, '$1-$2');
    } else {
      this.cep = valor;
    }
  }

  bloquearLetras(event: KeyboardEvent) {
    const teclasPermitidas = [
      'Backspace',
      'Tab',
      'ArrowLeft',
      'ArrowRight',
      'Delete'
    ];
    // permite teclas de controle
    if (teclasPermitidas.includes(event.key)) {
      return;
    }
    // permite apenas números
    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  isCepValido(): boolean {
    const numeros = this.cep.replace(/\D/g, '');
    return numeros.length === 8;
  }
    

  validarDadosPessoais() {
    if(this.nome.length < 3) {
      this.onEmitirAlerta("Nome inválido. Digite novamente"); 
      return;
    }    
    if(!this.isTelefoneValido()) {
      this.onEmitirAlerta("Telefone inválido. Digite novamente"); 
      return;
    }
    this.mostrarPainel2Frete = false;
    this.mostrarPainel3DadosPessoais = false;
    this.mostrarPainel4PagarAgoraOuRetirada = true;
  }

  formatarTelefone() {  
    let valor = this.telefone.replace(/\D/g, '');
    valor = valor.substring(0, 11);
    if (valor.length <= 2) {
      this.telefone = valor.replace(/(\d*)/, '($1');
    } 
    else if (valor.length <= 6) {  
      this.telefone = valor.replace(/(\d{2})(\d*)/, '($1)$2');
    } 
    else if (valor.length <= 10) {
      this.telefone = valor.replace(/(\d{2})(\d{4})(\d*)/, '($1)$2-$3');
    } 
    else {      
      this.telefone = valor.replace(/(\d{2})(\d{5})(\d*)/, '($1)$2-$3');
    }
  }

  bloquearLetrasTelefone(event: KeyboardEvent) {
    const teclasPermitidas = [
      'Backspace',
      'Tab',
      'ArrowLeft',
      'ArrowRight',
      'Delete'
    ];

    if (teclasPermitidas.includes(event.key)) return;

    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  isTelefoneValido(): boolean {
    const numeros = this.telefone.replace(/\D/g, '');
    return numeros.length === 11;
  }

  escolherPagamentoAtoOuRetirada(momentoPagamento: string) {
    if(momentoPagamento === 'PAGAMENTO-ANTECIPADO') {
      this.mostrarPainel4PagarAgoraOuRetirada = false;
      this.mostrarPainel5PagarAgoraCartaoOuPix = true;
      this.momentoPagamento = momentoPagamento;
    } else if (momentoPagamento === 'PAGAMENTO-RETIRADA') {
      this.mostrarPainel4PagarAgoraOuRetirada = false;
      this.mostrarPainel8FormaPagamentoRetirada = true;
      this.momentoPagamento = momentoPagamento;
    }
  }

  escolherPagamentoAgora(formaPagamento: string) {
    if(formaPagamento === 'cartao') {
      this.mostrarPainel5PagarAgoraCartaoOuPix = false;
      this.mostrarPainel6PagarCartao = true;
      this.formaPagamentoAntecipada = "CARTAO-CREDITO"

    } else if (formaPagamento === 'pix') {
      this.mostrarPainel5PagarAgoraCartaoOuPix = false;
      this.mostrarPainel7PagarPix = true;
      this.formaPagamentoAntecipada = "PIX"
    }
  }

  confirmarPagamentoAgoraCartao() {
    if(!this.isCartaoValido()) {
      this.onEmitirAlerta("Cartão inválido. Digite novamente"); 
      return;
    }
    //confirmar se foi pago - teria que chamar uma api de pagamento... etc...

    // this.mostrarPainel6PagarCartao = false;
    // this.mostrarPainel10PagamentoEfetuado = true;
    this.finalizarPedido("cartao");
  }

  isCartaoValido(): boolean {
    const numeros = this.numeroCartao.replace(/\D/g, '');
    return numeros.length >= 14 && numeros.length <= 16;
  }

  formatarCartao() {
    let valor = this.numeroCartao.replace(/\D/g, '');
    valor = valor.substring(0, 16);

    this.numeroCartao = valor.replace(/(\d{4})(?=\d)/g, '$1 ');
  }


  confirmarPagamentoAgoraPix() {    
    //confirmar se foi pago - teria que chamar api e verificar. 

    // this.mostrarPainel7PagarPix = false;
    // this.mostrarPainel10PagamentoEfetuado = true;
    this.finalizarPedido("pix");
  }

  escolherPagamentoNaEntrega() {
    this.mostrarPainel8FormaPagamentoRetirada = false;
    this.mostrarPainel9PedidoRealizadoSemPagamento = true;    
  }

  escolherFormaPagamentoNaRetirada(formaPagamento: string) {
    if(!formaPagamento) {
      this.onEmitirAlerta("Escolha uma forma de pagamento."); 
      return;
    }
    // this.mostrarPainel8FormaPagamentoRetirada = false;
    // this.mostrarPainel9PedidoRealizadoSemPagamento = true;
    this.finalizarPedido("retirada");  
  }

  voltarEtapa1() {
    this.mostrarPainel1EntregaOuRetirada = true;
    this.mostrarPainel2Frete = false;
    this.mostrarPainel3DadosPessoais = false;
    this.mostrarPainel4PagarAgoraOuRetirada = false;
    this.valorFrete = 0;
    this.valorTotal = this.valorProdutos;
  }

  voltarEtapa4() {
    this.mostrarPainel4PagarAgoraOuRetirada = true;
    this.mostrarPainel5PagarAgoraCartaoOuPix = false;
    this.mostrarPainel6PagarCartao = false;
    this.mostrarPainel7PagarPix = false;
    this.mostrarPainel8FormaPagamentoRetirada = false;

  }

  onEmitirAlerta(alerta: string) {
    this.emitirAlerta.emit(alerta);
  }

  finalizarPedido(tipo: string) {

    console.log("tentou finalizar o pedido uma vez.")

    this.isLoading = true;

    let pedido: Partial<FinalizarPedidoDTO> = {};

    pedido.cliente = this.nome;
    pedido.telefone = this.telefone;    
    pedido.valorFrete = 0;
    
    if(this.tipoEntrega === "endereco") {
      pedido.endereco = this.endereco + ", CEP: " + this.cep;
      pedido.entrega = 'endereco';
      pedido.kmEntrega = 10; //mudar isso por algum método de cálculo
      pedido.valorFrete = this.valorFrete; 
    } else if (this.tipoEntrega === "retirada") {
      pedido.endereco = "não informado";
      pedido.entrega = 'retirada';
      pedido.kmEntrega = 0;
      pedido.valorFrete = 0;
    } else {
      console.log("tipoentrega inválido.")
    }

    pedido.itens = [];
    let valor = 0;
    valor = valor + pedido.valorFrete;

    for(const pizza of this.carrinhoPizzas) {
      let sabores: string[] = [];
      for(const sabor of pizza.sabores) {
        sabores.push(sabor.id!);
      }
      const item: ItemPedidoDTO = {
        produtoId: pizza.id,
        quantidade: 1,
        saboresId: sabores
      }
      pedido.itens?.push(item);
      valor += pizza.valor;
    }
    
    for(const demais of this.carrinhoDemais) {      
      const item: ItemPedidoDTO = {
        produtoId: demais.id,
        quantidade: demais.quantidade,      
      }
      pedido.itens?.push(item);
      valor += demais.valor * demais.quantidade;
    }

    const pedidoFinal = pedido as FinalizarPedidoDTO;
    
    this.pedidoService.enviarPedidoBackend(pedidoFinal, this.idempotencyKey).pipe(

      //Erro Pedido
      catchError(err => {
        return throwError(() => ({ etapa: 'criacaoPedido', err }));
      }),

      switchMap((pedidoRes) => {
        const numeroPedido = (pedidoRes as any).id;

        console.log("Pedido = " + numeroPedido);

        return this.pedidoService.criarPagamentoBackend(numeroPedido, this.idempotencyKey).pipe(
          //Erro criação pagamento
          catchError(err => {
            return throwError(() => ({ etapa: 'criacaoPagamento', err }));
          }),

          switchMap((pagamentoRes) => {

            const pagamentoId = (pagamentoRes as any).id;
            
            //CRIAR O PAGAMENTO
            let pagamento: Partial<CriarPagamentoDTO> = {};

            pagamento.pedidoId = numeroPedido;
            pagamento.valor = valor;
            if(this.momentoPagamento === "PAGAMENTO-RETIRADA") {
              pagamento.momentoPagamento = this.momentoPagamento;
              pagamento.formaPagamento = this.formaPagamentoRetirada;
            } else if (this.momentoPagamento === "PAGAMENTO-ANTECIPADO") {
              pagamento.momentoPagamento = this.momentoPagamento;
              pagamento.formaPagamento = this.formaPagamentoAntecipada;
            }   
            
            const pagamentoFinal = pagamento as CriarPagamentoDTO;

            //Salvar o pedido no cookie:
            this.pedidoCookieService.adicionarPedidoAoCookie(numeroPedido, pedidoFinal.telefone);

            //Se inscrever no websocket para receber notificações
            this.wsService.inscreverPedido(numeroPedido, (notificacao: Notificacao) => {
              this.notificacaoService.adicionarNotificacao(notificacao);              
            });

            
            if(tipo === "pix") {
              return this.pedidoService.efetivarPagamentoPixBackend(pagamentoFinal, pagamentoId).pipe(
                //Erro efetivacao Pagamento Pix
                catchError(err => {
                  return throwError(() => ({ etapa: 'efetivacaoPagamento', err }));
                })

              );
            } else if(tipo === "cartao") {
              return this.pedidoService.efetivarPagamentoCartaoBackend(pagamentoFinal, pagamentoId).pipe(
                //Erro efetivacao Pagamento Cartao
                catchError(err => {
                  return throwError(() => ({ etapa: 'efetivacaoPagamento', err }));
                })

              );
            } else {
              return this.pedidoService.informarPagamentoRetiradaBackend(pagamentoFinal, pagamentoId).pipe(
                //Erro informar Pagamento Retirada
                catchError(err => {
                  return throwError(() => ({ etapa: 'efetivacaoPagamento', err }));
                })

              );
            }       
            
          })           
        );

      })

    ).subscribe({
      next: (resFinal) => {
        this.isLoading = false;        
        this.cdr.markForCheck();        
        
        //mudar de página conforme o tipo de pagamento:
        if(tipo === "pix") {
          this.mostrarPainel7PagarPix = false;
          this.mostrarPainel10PagamentoEfetuado = true;
        } else if (tipo === "cartao") {
          this.mostrarPainel6PagarCartao = false;
          this.mostrarPainel10PagamentoEfetuado = true;
        } else if (tipo === "retirada") {
          this.mostrarPainel8FormaPagamentoRetirada = false;
          this.mostrarPainel9PedidoRealizadoSemPagamento = true;
        }      

      },
      error: (erroCustom) => {

        this.isLoading = false;
        this.cdr.markForCheck();         

        if (erroCustom.etapa === 'criacaoPedido') {            
          this.mostrarPainel6PagarCartao = false;
          this.mostrarPainel7PagarPix = false; 
          this.mostrarPainel8FormaPagamentoRetirada = false;
          this.mostrarPainel11ErroPedido = true;  

          console.error('Erro ao criar o pedido');
        } else if (erroCustom.etapa === 'criacaoPagamento') {
          this.mostrarPainel6PagarCartao = false;
          this.mostrarPainel7PagarPix = false; 
          this.mostrarPainel8FormaPagamentoRetirada = false;
          this.mostrarPainel11ErroPedido = true;  

          console.error('Erro na criação do pagamento');
        } else {

          
          this.mostrarPainel6PagarCartao = false;
          this.mostrarPainel7PagarPix = false; 
          this.mostrarPainel8FormaPagamentoRetirada = false;
          this.mostrarPainel11ErroPedido = true;

          console.error('Erro na efetivação do pagamento');
        }

      }
    });

  }



  

}
