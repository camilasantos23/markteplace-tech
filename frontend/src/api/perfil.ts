import { api } from './client';
import type { Usuario, Paginado } from '../types';
import type { AnuncioResumo } from '../types/anuncioBusca';

export interface PerfilDetalhe {
  usuario: Usuario;
  anuncios: AnuncioResumo[];
}


export const getMeuPerfil = async (): Promise<PerfilDetalhe> => {
  const { data: usuario } = await api.get<Usuario>('/usuarios/eu');
  
  let anuncios: AnuncioResumo[] = [];
  try {
    const response = await api.get<Paginado<AnuncioResumo> | AnuncioResumo[]>(`/usuarios/${usuario.id}/anuncios`);
    if (Array.isArray(response.data)) {
      anuncios = response.data;
    } else {
      anuncios = response.data.itens || [];
    }
  } catch (error) {
    console.warn('Não foi possível carregar os anúncios do usuário', error);
  }

  return { usuario, anuncios };
};

export const getPerfilUsuario = async (id: number): Promise<PerfilDetalhe> => {
  const { data: usuario } = await api.get<Usuario>(`/usuarios/${id}`);
  
  let anuncios: AnuncioResumo[] = [];
  try {
    const response = await api.get<Paginado<AnuncioResumo> | AnuncioResumo[]>(`/usuarios/${id}/anuncios`);
    
    if (Array.isArray(response.data)) {
      anuncios = response.data;
    } else {
      anuncios = response.data.itens || [];
    }
  } catch (error) {
    console.warn('Não foi possível carregar os anúncios', error);
  }

  return { usuario, anuncios };
};

export const atualizarPerfil = async (dados: {
  nome: string;
  cursoId: number;
  telefone?: string;
}): Promise<Usuario> => {
  const { data } = await api.put<Usuario>('/usuarios/eu', dados);
  return data;
};

export const uploadFotoPerfil = async (file: File): Promise<Usuario> => {
  const formData = new FormData();
  formData.append('foto', file);
  const { data } = await api.put<Usuario>('/usuarios/eu/foto', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};