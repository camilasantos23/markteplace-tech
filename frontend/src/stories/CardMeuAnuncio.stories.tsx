import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import CardMeuAnuncio from '../components/anuncios/CardMeuAnuncio';
import type { AnuncioResumo } from '../types/anuncioBusca';

const meta: Meta<typeof CardMeuAnuncio> = {
  title: 'Anuncios/CardMeuAnuncio',
  component: CardMeuAnuncio,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <MemoryRouter>
        <div style={{ maxWidth: '320px' }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
  argTypes: {
    onAlterarEstado: { action: 'estado alterado' },
  },
};

export default meta;
type Story = StoryObj<typeof CardMeuAnuncio>;

const anuncioBase: AnuncioResumo = {
  id: 1,
  titulo: 'Notebook Dell Inspiron 15 i5 16GB RAM',
  modalidade: 'venda',
  preco: 2450,
  estadoConservacao: 'seminovo',
  estado: 'ativo',
  categoria: { id: 1, nome: 'Notebooks', slug: 'notebooks' },
  anunciante: { id: 10, nome: 'Abigail' },
  capaUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600',
  publicadoEm: new Date().toISOString(),
};

export const Ativo: Story = {
  args: {
    anuncio: anuncioBase,
  },
};

export const Pausado: Story = {
  args: {
    anuncio: { ...anuncioBase, estado: 'pausado' },
  },
};

export const Doacao: Story = {
  args: {
    anuncio: { 
      ...anuncioBase, 
      modalidade: 'doacao', 
      preco: null,
      estado: 'concluido'
    },
  },
};