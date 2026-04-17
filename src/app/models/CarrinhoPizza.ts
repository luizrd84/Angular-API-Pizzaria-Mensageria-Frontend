import { Sabor } from "./Sabor";

export interface CarrinhoPizza {
  id: string;
  nome: string;
  valor: number;
  imagem: string;  
  quantidadeSabores: number;
  sabores: Sabor[];
}