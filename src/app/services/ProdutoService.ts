import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Injectable } from '@angular/core';
import { Sabor } from '../models/Sabor';
import { ProdutoPizza } from '../models/ProdutoPizza';
import { ProdutoDemais } from '../models/ProdutoDemais';

@Injectable({
  providedIn: 'root'
})
export class ProdutoService  { 

    private apiUrl = 'http://localhost:8080';

    http = inject(HttpClient);
    
    sabores: Sabor[] = [];
    produtosPizzas: ProdutoPizza[] = [];
    produtosDemais: ProdutoDemais[] = [];


    buscarSabores() {
        return this.http.get<Sabor[]>( this.apiUrl + '/estoque/buscarSabores');        
    }

    buscarProdutosPizzas() {
        return this.http.get<ProdutoPizza[]>( this.apiUrl + '/estoque/buscarProdutosPizzas');        
    }

    buscarProdutosDemais() {
        return this.http.get<ProdutoDemais[]>( this.apiUrl + '/estoque/buscarProdutosDemais');        
    }

    imprimirSabores() {
        console.log(this.sabores);

        //fazer outros... métodos ....
    }

}
