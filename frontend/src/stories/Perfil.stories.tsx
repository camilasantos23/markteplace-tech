import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../store/slices/authSlice';
import anunciosReducer from '../store/slices/anunciosSlice';
import Perfil from '../pages/Perfil';


const mockStore = configureStore({
  reducer: { auth: authReducer, anuncios: anunciosReducer },
  preloadedState: {
    auth: {
      usuario: { 
        id: 1, nome: 'Shauna Shipman', email: 'estudante@academico.ifpb.edu.br', 
        curso: { id: 1, nome: 'Engenharia Civil' }, telefone: '(83) 99999-020', 
        fotoUrl: 'https://i.pravatar.cc/150?u=shauna', papel: 'estudante' as const
      },
      token: 'fake-token', loading: false, error: null
    },
    // @ts-ignore (ignorando o tipo estrito do anunciosSlice aqui)
    anuncios: { atual: null, loading: false, error: null }
  }
});

const meta: Meta<typeof Perfil> = {
  title: 'Páginas/Perfil',
  component: Perfil,
  decorators: [
    (Story) => (
      <Provider store={mockStore}>
        <MemoryRouter>
          <Story />
        </MemoryRouter>
      </Provider>
    ),
  ],
  parameters: {
  }
};

export default meta;
type Story = StoryObj<typeof Perfil>;

export const Padrao: Story = {};