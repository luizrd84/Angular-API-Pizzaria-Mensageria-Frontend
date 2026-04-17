import { ChangeDetectorRef, Component, signal, viewChild } from '@angular/core';
import { MessageModal } from '../../components/message-modal/message-modal';
import { inject } from '@angular/core';
import { PedidoCookieService } from '../../services/PedidoCookieService';
import { CarrinhoCompras } from '../../components/carrinho-compras/carrinho-compras';
import { CardPizza } from '../../components/card-pizza/card-pizza';
import { CardBebidas } from '../../components/card-bebidas/card-bebidas';
import { EscolherSabores } from '../../components/escolher-sabores/escolher-sabores';
import { ProdutoService } from '../../services/ProdutoService';
import { ProdutoPizza } from '../../models/ProdutoPizza';
import { CommonModule } from '@angular/common';
import { ProdutoDemais } from '../../models/ProdutoDemais';
import { CarrinhoPizza } from '../../models/CarrinhoPizza';
import { Sabor } from '../../models/Sabor';
import { FinalizarPedido } from '../../components/finalizar-pedido/finalizar-pedido';

@Component({
  selector: 'app-home',
  imports: [MessageModal, CarrinhoCompras, CardPizza, CardBebidas, EscolherSabores, CommonModule, FinalizarPedido],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {

  cdr = inject(ChangeDetectorRef); 

  pedidoCookieService = inject(PedidoCookieService);
  produtoService = inject(ProdutoService);

  //Modal para exibir mensagens na tela
  modal = viewChild<MessageModal>('modal');

  mostrarModalEscolhaSabores: boolean = false;

  saboresEscolhidos: string[] = [];
  idPizzaSelecionada!: string;
  quantidadeSaboresPizzaSelecionada: number = 0;
   
  produtosPizzas = signal<ProdutoPizza[]>([]);
  produtosDemais = signal<ProdutoDemais[]>([]);
  saboresPizzas = signal<Sabor[]>([]);


  carrinhoPizzas: CarrinhoPizza[] = [];
  carrinhoDemais: ProdutoDemais[] = [];

  valorTotal: number = 0;
  
  

  mostrarPainelPagamento: boolean = false;

  mostrarPainelPagamentoFunc() {

    if(this.carrinhoPizzas.length == 0 && this.carrinhoDemais.length == 0) {      
      const modalInstance = this.modal();   
      modalInstance!.showModal('Erro', 'O Carrinho está vazio. Adicione algum item para continuar.', 'Ok');   
      return;
    } 

    this.mostrarPainelPagamento = true;
  }

  
  ngOnInit() {
    this.produtoService.buscarSabores().subscribe(sabores => {
      this.produtoService.sabores = sabores;      
      this.saboresPizzas.set(sabores);      
    });

    this.produtoService.buscarProdutosPizzas().subscribe(produtosPizzas => {
      this.produtoService.produtosPizzas = produtosPizzas;      
      this.produtosPizzas.set(produtosPizzas);      
    });

    this.produtoService.buscarProdutosDemais().subscribe(produtosDemais => {
      this.produtoService.produtosDemais = produtosDemais;
      this.produtosDemais.set(produtosDemais);      
    });

    
  }



  salvarCookie() {
    this.pedidoCookieService.adicionarPedidoAoCookie("69d5746c72cd0c357414ad2e", "99999999");
    this.pedidoCookieService.adicionarPedidoAoCookie("69d57cea7bf92749dacd77f8", "99999999");
  }

  carregarCookie() {
    this.pedidoCookieService.getPedidosDoCookie()
    .forEach(p => console.log(p));
  }

  carregarPedidos() { 
 
    this.pedidoCookieService.buscarMeusPedidos()
      .subscribe(res => {
        console.log(res);
      }
    );
  }

  limparCookie() {
    document.cookie = "pedidos=; path=/; max-age=0";
  }

  mostrarModal() {    
    const modalInstance = this.modal();   
    modalInstance!.showModal('Sucesso', 'Login efetuado com sucesso', 'Ok');   
    //this.cdr.markForCheck();  
  }

  mostrarModalComComando() {    
    const modalInstance = this.modal();   
    modalInstance!.showModalWithCommand('Sucesso', 'Login efetuado com sucesso', 'Ok', "/");       
  }

  abrirEscolhaSabores(id: string) {
    this.saboresEscolhidos = [];
    this.idPizzaSelecionada = id;
    this.quantidadeSaboresPizzaSelecionada = this.produtoService.produtosPizzas
      .find(p => p.id === id)?.quantidadeSabores || 1;
    this.mostrarModalEscolhaSabores = true;
  }

  fecharEscolhaSabores() {
    this.mostrarModalEscolhaSabores = false;
  }

  receberSaboresEscolhidos(sabores: string[]) {
    this.saboresEscolhidos = sabores;
    console.log("Sabores escolhidos:", this.saboresEscolhidos);
    console.log("Pizza selecionada:", this.idPizzaSelecionada);
    
    let pizza: ProdutoPizza | undefined = this.produtosPizzas().find(p => p.id === this.idPizzaSelecionada);

    let saboresPizza: Sabor[] = [];
    
    for(let saborEscolhido of this.saboresEscolhidos) {
      let saborEncontrado = this.produtoService.sabores.find(s => s.sabor === saborEscolhido);
      if (saborEncontrado) {
        saboresPizza.push(saborEncontrado);
      } else {
        console.error("Sabor não encontrado:", saborEscolhido);
      }
    }

    if (pizza) {
      const carrinhoPizza: CarrinhoPizza = {
        id: pizza.id,
        nome: pizza.nome,
        valor: pizza.valor,
        imagem: pizza.imagem,
        quantidadeSabores: pizza.quantidadeSabores,
        sabores: saboresPizza
      };

      this.carrinhoPizzas = [...this.carrinhoPizzas, carrinhoPizza];

    } else {
      console.error("Pizza não encontrada para o ID:", this.idPizzaSelecionada);
    }

    this.fecharEscolhaSabores();
    this.atualizarTotal();
  }

  tratarCliqueCardBebidas(id: string) {    
    let produto: ProdutoDemais | undefined = this.produtosDemais().find(p => p.id === id);
    
    if (produto) {
      //verificar se produto já está no carrinho e somar...
      const busca = this.carrinhoDemais.find(p => p.id === id);

      if (busca) {
        busca.quantidade += 1;        
      } else {
        produto.quantidade = 1;
        this.carrinhoDemais = [...this.carrinhoDemais, produto];
      }
    } else {
      console.error("Produto não encontrado para o ID:", id);
    }
    this.atualizarTotal();  
  }

  aumentarQuantidadeBebidas(id: string) {

    const busca = this.carrinhoDemais.find(p => p.id === id);

    if (busca) {
      busca.quantidade += 1;     
    } else {
      console.error("Produto não encontrado para o ID:", id);
    }

    this.atualizarTotal();
  }

  diminuirQuantidadeBebidas(id: string) {
    const busca = this.carrinhoDemais.find(p => p.id === id);

    if (busca) {
      if (busca.quantidade == 1) {
        this.carrinhoDemais = this.carrinhoDemais.filter(p => p.id !== id);
        return;
      }
      busca.quantidade -= 1;     
    } else {
      console.error("Produto não encontrado para o ID:", id);
    }
    this.atualizarTotal();
  }

  excluirPizzaDoCarrinho(id: string) {    
    this.carrinhoPizzas = this.carrinhoPizzas.filter(p => p.id !== id);
    this.atualizarTotal()
  }

  atualizarTotal() {
    let totalPizzas = this.carrinhoPizzas.reduce((total, pizza) => total + pizza.valor, 0);
    let totalDemais = this.carrinhoDemais.reduce((total, produto) => total + (produto.valor * produto.quantidade), 0);
    this.valorTotal = totalPizzas + totalDemais;   
  }

  onfecharModalFinalizarPedido(acao: string) {
    this.mostrarPainelPagamento = false;    

    if(acao === 'ok') {
      this.carrinhoPizzas = [];
      this.carrinhoDemais = [];
      this.valorTotal = 0;
    } else if (acao === 'cancelar') {

    } else if (acao === 'erro') {
      console.error("Ocorreu um erro no pagamento. Tente novamente.");
    } else {
      console.error("Ação desconhecida:", acao);
    }
  }

  onAlertaEscolhaSaboresExcedido(alerta: string) {
    const modalInstance = this.modal();   
    modalInstance!.showModal('Alerta', alerta, 'Ok');   

  }

  onAlertasFinalizarPedido(alerta:string) {
    const modalInstance = this.modal();   
    modalInstance!.showModal("Alerta", alerta, 'Ok');   
  }

}
