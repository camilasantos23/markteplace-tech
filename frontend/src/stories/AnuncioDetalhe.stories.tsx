import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import anunciosReducer from '../store/slices/anunciosSlice';
import authReducer from '../store/slices/authSlice';
import interessesReducer from '../store/slices/interessesSlice';
import AnuncioDetalhe from '../pages/AnuncioDetalhe';

const mockStore = configureStore({
  reducer: { anuncios: anunciosReducer, auth: authReducer, interesses: interessesReducer },
  preloadedState: {
    anuncios: { 
      atual: null, 
      loading: false, 
      error: null 
    }
  }
});

const meta: Meta<typeof AnuncioDetalhe> = {
  title: 'Páginas/AnuncioDetalhe',
  component: AnuncioDetalhe,
  decorators: [
    (Story) => (
      <Provider store={mockStore}>
        <MemoryRouter initialEntries={['/anuncios/1']}>
          <Routes>
            <Route path="/anuncios/:id" element={<Story />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof AnuncioDetalhe>;

export const Padrao: Story = {};