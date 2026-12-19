import axios from 'axios';
import { api } from './client';
import type { EstadoAnuncio } from '../types';
import type { Interesse } from '../types/interesse';

// Contrato oficial da etapa 2: InteresseController.java e Interesse.java.
const ROTA = '/interesses';

function estadoValido(estado: unknown): estado is EstadoAnuncio {
  return ['ativo', 'pausado', 'reservado', 'vendido', 'concluido'].includes(String(estado));
}

/** Converte o DTO do servidor para o modelo de interesses já usado pelo Redux. */
function converter(item: unknown): Interesse {
  const i = item as {
    anuncio?: {
      id?: number; titulo?: string; modalidade?: unknown; preco?: unknown;
      capaUrl?: unknown; estado?: unknown; removido?: unknown;
    };
    estadoAoAdicionar?: unknown;
    adicionadoEm?: unknown;
  } | null;
  const a = i?.anuncio;
  if (!i || !a || typeof a.id !== 'number' || !Number.isSafeInteger(a.id) || a.id <= 0 ||
      typeof a.titulo !== 'string' ||
      (a.modalidade !== 'venda' && a.modalidade !== 'doacao') ||
      !(a.preco === null || (typeof a.preco === 'number' && Number.isFinite(a.preco))) ||
      !estadoValido(i.estadoAoAdicionar) || !estadoValido(a.estado) ||
      typeof a.removido !== 'boolean') {
    throw new Error('Resposta de interesses incompatível. Confira se o backend da etapa 2 está atualizado.');
  }

  return {
    anuncio: {
      id: a.id,
      titulo: a.titulo,
      modalidade: a.modalidade,
      preco: a.preco as number | null,
      capaUrl: typeof a.capaUrl === 'string' && a.capaUrl.trim() ? a.capaUrl : null,
    },
    estadoAoAdicionar: i.estadoAoAdicionar,
    estadoAtual: a.estado,
    removido: a.removido,
  };
}

export async function listarInteresses(signal?: AbortSignal): Promise<Interesse[]> {
  const { data } = await api.get<unknown>(ROTA, { signal });
  // A API oficial devolve a lista completa, sem paginação.
  if (!Array.isArray(data)) throw new Error('Formato de listagem de interesses inesperado.');
  return data.map(converter);
}

export async function adicionarInteresse(anuncioId: number, signal?: AbortSignal): Promise<void> {
  // PUT sem corpo. A API responde 200 com o interesse; o thunk recarrega a lista.
  await api.put(`${ROTA}/${anuncioId}`, undefined, { signal });
}

export async function removerInteresse(anuncioId: number, signal?: AbortSignal): Promise<void> {
  // DELETE sem corpo, resposta 204.
  await api.delete(`${ROTA}/${anuncioId}`, { signal });
}

export function mensagemInteresses(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    const status = erro.response?.status;
    if (status === 404 || status === 405) {
      return erro.response?.data?.mensagem ?? 'Recurso indisponível. Confira o backend da etapa 2.';
    }
    return erro.response?.data?.mensagem ?? 'Não foi possível acessar a lista de interesses.';
  }
  return erro instanceof Error ? erro.message : 'Não foi possível concluir a operação.';
}
