import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { LOCALE_ID } from '@angular/core';

@Component({
  selector: 'app-card-bebidas',
  imports: [CurrencyPipe],
  providers: [
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],
  templateUrl: './card-bebidas.html',
  styleUrl: './card-bebidas.css',
})
export class CardBebidas {

  @Input() id!: string;
  @Input() nome!: string;
  @Input() valor!: number;
  @Input() imagem!: string;

  @Output() cliqueAdicionarAoCarrinho = new EventEmitter<string>();


  finalizarEscolhaSabores() {
    this.cliqueAdicionarAoCarrinho.emit(this.id);    
  }

}
