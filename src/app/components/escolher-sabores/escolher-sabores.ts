import { Component, Output, EventEmitter, Input } from '@angular/core';
import { Sabor } from '../../models/Sabor';

@Component({
  selector: 'app-escolher-sabores',
  imports: [],
  templateUrl: './escolher-sabores.html',
  styleUrl: './escolher-sabores.css',
})
export class EscolherSabores {

  @Output() fecharModal = new EventEmitter<void>();
  
  @Input() listaSabores: Sabor[] = [];
  
  @Input()
  saboresEscolhidos: string[] = [];

  @Output() 
  confirmarSabores = new EventEmitter<string[]>();

  @Input() pizzaNome!: string;

  @Input()
  maximoSabores: number = 1;

  @Output() 
  alertaSaboresExcedidos = new EventEmitter<string>();


  ngOnInit() {
    document.body.style.overflow = 'hidden';
  }

  ngOnDestroy() {
    document.body.style.overflow = 'auto';
  }


  selecionarSabor(sabor: string) {

    if (this.saboresEscolhidos.length < this.maximoSabores) {
      this.saboresEscolhidos.push(sabor);
    }
    else {
      this.alertaSaboresExcedidos.emit("Limite de sabores atingido! Você pode escolher no máximo " + this.maximoSabores + " sabores.");          
    }
  }

  removerSabor(sabor: string) {
    const index = this.saboresEscolhidos.indexOf(sabor);  
    if (index > -1) {
      this.saboresEscolhidos.splice(index, 1);
    }
  }

  fecharModalWindow() {
    this.fecharModal.emit();
  }

  finalizarEscolhaSabores() {
    if(this.saboresEscolhidos.length < 1) {
      this.alertaSaboresExcedidos.emit("Escolha pelo menos um sabor.");          
      return;
    }
    this.confirmarSabores.emit(this.saboresEscolhidos);
  }

  
}
