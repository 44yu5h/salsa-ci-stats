import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// HeroUI providers
import { HeroUIProvider } from '@heroui/react';
import { ToastProvider } from '@heroui/toast';

import App from './App.tsx';
import { Provider } from './provider.tsx';
import '@/styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename='/ci-dashboard/'>
      <HeroUIProvider>
        <ToastProvider placement={'top-center'} toastOffset={60} />
        <Provider>
          <App />
        </Provider>
      </HeroUIProvider>
    </BrowserRouter>
  </React.StrictMode>
);
