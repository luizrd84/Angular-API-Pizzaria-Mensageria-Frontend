import { Component } from '@angular/core';
import { inject } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { ProdutoService } from '../../services/ProdutoService';
import { signal } from '@angular/core';
import { ProdutoPizza } from '../../models/ProdutoPizza';
import { ProdutoDemais } from '../../models/ProdutoDemais';
import { Sabor } from '../../models/Sabor';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { QuantidadeSaborDTO } from '../../models/QuantidadeSaborDTO';
import { switchMap } from 'rxjs';
import { timer } from 'rxjs';
import { ViewChildren } from '@angular/core';
import { QueryList } from '@angular/core';
import { ElementRef } from '@angular/core';
import { QuantidadeProdutoDTO } from '../../models/QuantidadeProdutoDTO';
import { MessageModal } from '../../components/message-modal/message-modal';
import { viewChild } from '@angular/core';
import { ProdutoDTO } from '../../models/ProdutoDTO';



@Component({
  selector: 'app-pizzaria-dashboard-estoque',
  imports: [FormsModule, CurrencyPipe, MessageModal],
  providers: [
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],
  templateUrl: './pizzaria-dashboard-estoque.html',
  styleUrl: './pizzaria-dashboard-estoque.css',
})
export class PizzariaDashboardEstoque {

  
  cdr = inject(ChangeDetectorRef); 

  produtoService = inject(ProdutoService);
   
  produtosPizzas = signal<ProdutoPizza[]>([]);
  produtosDemais = signal<ProdutoDemais[]>([]);
  produtosDemaisEditados = signal<ProdutoDemais[]>([]);
  saboresPizzas = signal<Sabor[]>([]);
  saboresEditados = signal<Sabor[]>([]);

  mostrarCadastroNovaPizza: boolean = false;
  mostrarCadastroNovoSabor: boolean = false;
  mostrarCadastroNovoProdutoDemais: boolean = false;

  novaPizza: ProdutoPizza = {id: "", imagem: "", nome: "", quantidadeSabores: 1, valor: 0.01};
  novoSabor: string = "";
  novoProduto: ProdutoDemais = {id: "", imagem: "", nome: "", quantidade: 1, valor: 0.01};

  @ViewChildren('inputQtd') inputs!: QueryList<ElementRef>;
  @ViewChildren('inputQtdProd') inputsProd!: QueryList<ElementRef>;
  

  
  modal = viewChild<MessageModal>('modal');
  
  ngOnInit() {
    this.atualizarListas();

    
  }

  mostrarModal() {    
    const modalInstance = this.modal();   
    modalInstance!.showModal('Sucesso', 'Login efetuado com sucesso', 'Ok');       
  }

  atualizarListas() {
    this.produtoService.buscarSabores().subscribe(sabores => {        
      this.saboresPizzas.set(sabores);  
      this.saboresEditados.set(
        sabores.map(s => ({ 
          sabor: s.sabor, quantidade: 0, id: s.id
        }))
      );    
    });

    this.produtoService.buscarProdutosPizzas().subscribe(produtosPizzas => {      
      this.produtosPizzas.set(produtosPizzas);      
    });

    this.produtoService.buscarProdutosDemais().subscribe(produtosDemais => {      
      this.produtosDemais.set(produtosDemais);      
      this.produtosDemaisEditados.set(
        produtosDemais.map(p => ({ 
          nome: p.nome, id: p.id, imagem: p.imagem, quantidade: 0, valor: p.valor
        }))
      );    
    });
  }

  atualizarQuantidadeDemaisProdutos(id: string, event: Event) {
    let valor = (event.target as HTMLInputElement).value;
    valor = valor.replace(',', '.');
    const numero = parseFloat(valor);
    if (isNaN(numero)) return;    
    this.produtosDemaisEditados.update(lista =>
      lista.map(item =>
        item.id === id
          ? { ...item, quantidade: numero }
          : item
      )
    );
  }

  salvarNovaQuantidadeDemaisProdutos() {
    if( this.produtosDemaisEditados().some(item => 
      typeof item.quantidade === 'number' && !isNaN(item.quantidade))) {        
        const produtos: QuantidadeProdutoDTO[] = [];

        this.produtosDemaisEditados().forEach(p => {
          if(p.quantidade <= 0) {
            return;
          }
          const produto: QuantidadeProdutoDTO = {
            produtoId: p.id, quantidade: p.quantidade            
          };
          produtos.push(produto);
        });

        if(produtos.length === 0) {
          const modalInstance = this.modal();   
          modalInstance!.showModal('Alerta', "Informe pelo menos uma quantidade de produtos.", 'Ok');   
          return;
        }
        //Limpar os inputs
        this.inputsProd.forEach(i => i.nativeElement.value = '');

        this.produtoService.definirQuantidadeProdutos(produtos).pipe(
          switchMap(() => timer(800)),
        ).subscribe({
          next: () => {            
            this.atualizarListas();
            const modalInstance = this.modal();   
            modalInstance!.showModal('Sucesso', "Quantidades atualizadas.", 'Ok');  
            this.cdr.markForCheck(); 
          },
          error: (err) => {
            const modalInstance = this.modal();   
            modalInstance!.showModal('Alerta', "Erro ao enviar dados para o servidor, tente novamente.", 'Ok');           
          }
          
        });

    } else {
      console.log("Não há dados para enviar, favor preencha algum campo");
    }           
  }

  atualizarQuantidadeSabores(id: string, event: Event) {
    let valor = (event.target as HTMLInputElement).value;
    valor = valor.replace(',', '.');
    const numero = parseFloat(valor);
    if (isNaN(numero)) return;    
    this.saboresEditados.update(lista =>
      lista.map(item =>
        item.id === id
          ? { ...item, quantidade: numero }
          : item
      )
    );
  }

  salvarNovaQuantidadeSabores() {    
    if( this.saboresEditados().some(item => 
      typeof item.quantidade === 'number' && !isNaN(item.quantidade))) {        
        const sabores: QuantidadeSaborDTO[] = [];

        this.saboresEditados().forEach(s => {
          if(s.quantidade <= 0) {
            return;
          }
          const sabor: QuantidadeSaborDTO = {
            saborId: s.id!, quantidade: s.quantidade
          };
          sabores.push(sabor);
        });

        if(sabores.length === 0) {
          const modalInstance = this.modal();   
          modalInstance!.showModal('Alerta', "Informe pelo menos uma quantidade dos sabores.", 'Ok');   
          return;
        }
        //Limpar os inputs
        this.inputs.forEach(i => i.nativeElement.value = '');

        this.produtoService.definirQuantidadeSabores(sabores).pipe(
          switchMap(() => timer(800)),
        ).subscribe({
          next: () => {            
            this.atualizarListas();
            const modalInstance = this.modal();   
            modalInstance!.showModal('Sucesso', "Quantidades atualizadas.", 'Ok');  
            this.cdr.markForCheck(); 

          },
          error: (err) => {        
            const modalInstance = this.modal();   
            modalInstance!.showModal('Alerta', "Erro ao enviar dados para o servidor, tente novamente.", 'Ok');           
          }

        });

    } else {
      console.log("Não há dados para enviar, favor preencha algum campo");
    }       
  }

  abrirMenuCadastroNovaPizza() {
    this.mostrarCadastroNovaPizza = true;
  }

  abrirMenuCadastroNovoSabor() {
    this.mostrarCadastroNovoSabor = true;
  }

  abrirMenuCadastroNovaProdutoDemais() {
    this.mostrarCadastroNovoProdutoDemais = true;
  }

  confirmarCadastramentoPizza() {

    if(this.novaPizza.imagem === "" || this.novaPizza.nome === "" ||
      this.novaPizza.quantidadeSabores < 1 || this.novaPizza.valor < 0.01) 
    {
      const modalInstance = this.modal();   
      modalInstance!.showModal('Alerta', "Dados inválidos, preencha todos os campos.", 'Ok');   
      return;
    }
    
    const produto: ProdutoDTO = { 
      nome: this.novaPizza.nome, valor: this.novaPizza.valor, imagem: this.novaPizza.imagem,
      quantidade: 1, pizza: true, quantidadeSabores: this.novaPizza.quantidadeSabores
    }
    
    this.produtoService.cadastrarProduto(produto).pipe(
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {            
        this.atualizarListas();              
        this.mostrarCadastroNovaPizza = false;
        const modalInstance = this.modal();   
        this.novaPizza  = {id: "", imagem: "", nome: "", quantidadeSabores: 1, valor: 0.01};  
        modalInstance!.showModal('Sucesso', "Pizza cadastrada com sucesso.", 'Ok');   
        this.cdr.markForCheck(); 
      },
      error: (err) => {
        const modalInstance = this.modal();   
        modalInstance!.showModal('Alerta', "Erro ao enviar dados para o servidor, tente novamente.", 'Ok');   
        console.error(err);
      }
    });    
    
  }

  deletarPizza(id:string) {
    this.produtoService.deleteProduto(id).pipe(
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {            
        this.atualizarListas();                      
        const modalInstance = this.modal();   
        modalInstance!.showModal('Sucesso', "Pizza deletada com sucesso.", 'Ok');   
        this.cdr.markForCheck(); 
      },
      error: (err) => {
        const modalInstance = this.modal();   
        modalInstance!.showModal('Alerta', "Erro ao deletar a pizza, tente novamente.", 'Ok');   
        console.error(err);
      }
    });  
  }

  confirmarCadastramentoSabor() {
    if(this.novoSabor === "") {
      const modalInstance = this.modal();   
      modalInstance!.showModal('Alerta', "Dados inválidos, preencha o Sabor.", 'Ok');   
      return;
    }
    
    const sabor: Sabor = { 
      sabor: this.novoSabor, quantidade: 1
    }
    
    this.produtoService.cadastrarSabor(sabor).pipe(
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {            
        this.atualizarListas();              
        this.mostrarCadastroNovoSabor = false;
        this.novoSabor = "";
        const modalInstance = this.modal();   
        modalInstance!.showModal('Sucesso', "Sabor cadastrado com sucesso.", 'Ok');   
        this.cdr.markForCheck(); 
      },
      error: (err) => {
        const modalInstance = this.modal();   
        modalInstance!.showModal('Alerta', "Erro ao enviar dados para o servidor, tente novamente.", 'Ok');   
        console.error(err);
      }
    });    
    
  }

  deletarSabor(id: string) {
    this.produtoService.deleteSabor(id).pipe(
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {            
        this.atualizarListas();                      
        const modalInstance = this.modal();   
        modalInstance!.showModal('Sucesso', "Sabor deletado com sucesso.", 'Ok');   
        this.cdr.markForCheck(); 
      },
      error: (err) => {
        const modalInstance = this.modal();   
        modalInstance!.showModal('Alerta', "Erro ao deletar o sabor, tente novamente.", 'Ok');   
        console.error(err);
      }
    });  
  }

  confirmarCadastramentoProdutoDemais() {
    
    if(this.novoProduto.imagem === "" || this.novoProduto.nome === "" ||
      this.novoProduto.quantidade < 0 || this.novoProduto.valor < 0.01) 
    {
      const modalInstance = this.modal();   
      modalInstance!.showModal('Alerta', "Dados inválidos, preencha todos os campos.", 'Ok');   
      return;
    }
    
    const produto: ProdutoDTO = { 
      nome: this.novoProduto.nome, valor: this.novoProduto.valor, imagem: this.novoProduto.imagem,
      quantidade: this.novoProduto.quantidade, pizza: false, quantidadeSabores: 0
    }
    
    this.produtoService.cadastrarProduto(produto).pipe(
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {            
        this.atualizarListas();              
        this.mostrarCadastroNovoProdutoDemais = false;
        const modalInstance = this.modal();   
        this.novoProduto  = {id: "", imagem: "", nome: "", quantidade: 1, valor: 0.01};  
        modalInstance!.showModal('Sucesso', "Produto cadastrado com sucesso.", 'Ok');   
        this.cdr.markForCheck(); 
      },
      error: (err) => {
        const modalInstance = this.modal();   
        modalInstance!.showModal('Alerta', "Erro ao enviar dados para o servidor, tente novamente.", 'Ok');   
        console.error(err);
      }
    });    


    //enviar requisição
    //se der certo, fechar. 
    
    this.mostrarCadastroNovoProdutoDemais = false;
  }

  deletarProdutoDemais(id: string) {
    this.produtoService.deleteProduto(id).pipe(
      switchMap(() => timer(800)),
    ).subscribe({
      next: () => {            
        this.atualizarListas();                      
        const modalInstance = this.modal();   
        modalInstance!.showModal('Sucesso', "Produto deletado com sucesso.", 'Ok');   
        this.cdr.markForCheck(); 
      },
      error: (err) => {
        const modalInstance = this.modal();   
        modalInstance!.showModal('Alerta', "Erro ao deletar o produto, tente novamente.", 'Ok');   
        console.error(err);
      }
    });  
  }

  onInputMoeda(event: any, obj: any, campo: string) {
    let valor = event.target.value;

    valor = valor.replace(/\D/g, '');
    const numero = Number(valor) / 100;

    obj[campo] = numero;
  }

  formatarMoeda(valor: number): string {
    return valor.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }
}
