import type { Meta, StoryObj } from '@storybook/react';
import BotaoInteresse from './BotaoInteresse';

const meta: Meta<typeof BotaoInteresse> = {
  title: 'Interesses/BotaoInteresse',
  component: BotaoInteresse,
  tags: ['autodocs'],
  args: { adicionado: false, ocupado: false, onToggle: () => {} },
};
export default meta;
type Story = StoryObj<typeof BotaoInteresse>;
export const Disponivel: Story = {};
export const Adicionado: Story = { args: { adicionado: true } };
export const Carregando: Story = { args: { ocupado: true } };
export const Indisponivel: Story = { args: { indisponivel: true } };
