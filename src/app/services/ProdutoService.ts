import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Injectable } from '@angular/core';
import { Sabor } from '../models/Sabor';
import { ProdutoPizza } from '../models/ProdutoPizza';
import { ProdutoDemais } from '../models/ProdutoDemais';
import { ProdutoDTO } from '../models/ProdutoDTO';
import { QuantidadeProdutoDTO } from '../models/QuantidadeProdutoDTO';
import { QuantidadeSaborDTO } from '../models/QuantidadeSaborDTO';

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

    //POSTS

    cadastrarProduto(produto: ProdutoDTO) {
        return this.http.post(this.apiUrl + '/estoque/cadastrarProduto', 
            produto 
        );
    }

    cadastrarSabor(sabor: Sabor) {
        return this.http.post(this.apiUrl + '/estoque/cadastrarSabor', 
            sabor 
        );
    }

    definirQuantidadeSabores(sabores: QuantidadeSaborDTO[]) {
        return this.http.post(this.apiUrl + '/estoque/definirQuantidadeSabores', 
            sabores
        );
    }

    definirQuantidadeProdutos(produtos: QuantidadeProdutoDTO[]) {
        return this.http.post(this.apiUrl + '/estoque/definirQuantidadeProdutos', 
            produtos
        );
    }

    //DELETES 

    deleteSabor(saborId: string) {
        return this.http.delete(this.apiUrl + '/estoque/deletarSabor/' + saborId);                    
    }

    deleteProduto(produtoId: string) {
        return this.http.delete(this.apiUrl + '/estoque/deletarProduto/' + produtoId);                    
    }

    

}
