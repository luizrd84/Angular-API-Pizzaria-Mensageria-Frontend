import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CarrinhoPizza } from '../../models/CarrinhoPizza';
import { ProdutoDemais } from '../../models/ProdutoDemais';
//import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CurrencyPipe } from '@angular/common';
import { LOCALE_ID } from '@angular/core';

@Component({
  selector: 'app-carrinho-compras',
  imports: [CommonModule, CurrencyPipe],
  providers: [
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],
  templateUrl: './carrinho-compras.html',
  styleUrl: './carrinho-compras.css',
})
export class CarrinhoCompras {


  @Input() carrinhoComprasPizzas: CarrinhoPizza[] = [];
  @Input() carrinhoComprasDemais: ProdutoDemais[] = [];
  @Input() valorTotal: number = 0;


  @Output() aumentar = new EventEmitter<string>();
  @Output() diminuir = new EventEmitter<string>();
  @Output() excluirPizza = new EventEmitter<string>();

  @Output() abrirModalFinalizarPedido = new EventEmitter();

  
  constructor() {    

  }

  onAumentar(id: string) {
    this.aumentar.emit(id);
  }

  onDiminuir(id: string) {
    this.diminuir.emit(id);
  }

  onExcluirPizza(id: string) {    
    this.excluirPizza.emit(id);
  }

  onAbrirModalFinalizarPedido() {
    this.abrirModalFinalizarPedido.emit();
  }
    
}
