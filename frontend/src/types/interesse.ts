import type { EstadoAnuncio, Modalidade } from './index';

/** Modelo utilizado no frontend. O adaptador de API é responsável pelo formato do servidor. */
export interface Interesse {
  anuncio: {
    id: number;
    titulo: string;
    modalidade: Modalidade;
    preco: number | null; // em reais
    capaUrl: string | null;
  };
  estadoAoAdicionar: EstadoAnuncio;
  estadoAtual: EstadoAnuncio | null;
  removido: boolean;
}
