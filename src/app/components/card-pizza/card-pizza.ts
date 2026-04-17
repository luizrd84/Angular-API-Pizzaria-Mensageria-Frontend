import { ChangeDetectorRef, Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { LOCALE_ID } from '@angular/core';

@Component({
  selector: 'app-card-pizza',
  imports: [CurrencyPipe],
  providers: [
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],
  templateUrl: './card-pizza.html',
  styleUrl: './card-pizza.css',
})
export class CardPizza {

  @Input() id!: string;
  @Input() nome!: string;
  @Input() valor!: number;
  @Input() imagem!: string;
  @Input() quantidadeSabores!: number;

 
  
  saboresEscolhidos: string[] = [];

  @Output() abrirSabores = new EventEmitter<string>();

  abrirEscolhaSabores() {    
    this.abrirSabores.emit(this.id);
  }



}
