import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import CardInteresse from './CardInteresse';
import type { Interesse } from '../../types/interesse';

const exemplo: Interesse = {
  anuncio: { id: 1, titulo: 'Teclado mecânico', modalidade: 'venda', preco: 150, capaUrl: null },
  estadoAoAdicionar: 'ativo', estadoAtual: 'ativo', removido: false,
};
const meta: Meta<typeof CardInteresse> = {
  title: 'Interesses/CardInteresse',
  component: CardInteresse,
  tags: ['autodocs'],
  decorators: [Story => <MemoryRouter><Story /></MemoryRouter>],
  args: { interesse: exemplo, onRemover: () => {} },
};
export default meta;
type Story = StoryObj<typeof CardInteresse>;
export const Ativo: Story = {};
export const MudouDeEstado: Story = { args: { interesse: { ...exemplo, estadoAtual: 'reservado' } } };
export const Removido: Story = { args: { interesse: { ...exemplo, estadoAtual: null, removido: true } } };
