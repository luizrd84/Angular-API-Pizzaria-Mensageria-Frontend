import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NotaFiscalDTO } from '../../models/NotaFiscalDTO';
import { ProdutoPizza } from '../../models/ProdutoPizza';
import { signal } from '@angular/core';
import { ProdutoDemais } from '../../models/ProdutoDemais';
import { Sabor } from '../../models/Sabor';
import { Signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { LOCALE_ID } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-exibir-nota-fiscal',
  imports: [FormsModule, CurrencyPipe, DatePipe],
  providers: [ DatePipe,
    { provide: LOCALE_ID, useValue: 'pt-BR' }
  ],
  templateUrl: './exibir-nota-fiscal.html',
  styleUrl: './exibir-nota-fiscal.css',
})
export class ExibirNotaFiscal {

  @Input() notaFiscal!: NotaFiscalDTO; 
 

  @Input() produtosPizzasMap!: Signal<Map<string, ProdutoPizza>>;
  @Input() produtosDemaisMap!: Signal<Map<string, ProdutoDemais>>;
  @Input() saboresMap!: Signal<Map<string, Sabor>>;

  @Output() fecharModal = new EventEmitter<void>();

  onFecharModal() {    
    this.fecharModal.emit();
  }
  

}
