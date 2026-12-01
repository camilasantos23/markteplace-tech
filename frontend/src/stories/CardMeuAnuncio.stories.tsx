import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import CardMeuAnuncio from '../components/anuncios/CardMeuAnuncio';
import type { Anuncio } from '../types';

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

const anuncioBase: Anuncio = {
  id: 1,
  titulo: 'Notebook Dell Inspiron 15 i5 16GB RAM',
  descricao: 'Notebook em ótimo estado, com carregador.',
  modalidade: 'venda',
  precoCentavos: 245000, // R$ 2.450,00
  estadoConservacao: 'seminovo',
  estado: 'ativo',
  localEntrega: 'Campus Cajazeiras',
  categoria: { id: 1, nome: 'Notebooks', slug: 'notebooks' },
  anunciante: { 
    id: 10, 
    nome: 'Abigail', 
    email: 'abigail@academico.ifpb.edu.br', 
    curso: null, 
    papel: 'estudante' 
  },
  fotos: [
    { id: 1, url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600', capa: true }
  ],
  criadoEm: new Date().toISOString(),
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
      precoCentavos: null,
      estado: 'concluido'
    },
  },
};