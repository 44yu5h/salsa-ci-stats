import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// HeroUI providers
import { HeroUIProvider } from '@heroui/react';
import { ToastProvider } from '@heroui/toast';

import App from './App.tsx';
import { Provider } from './provider.tsx';
import '@/styles/globals.css';

// Set basename based on build mode
const getBasename = () => {
  const mode = import.meta.env.MODE;

  switch (mode) {
    case 'gitlab-pages':
      return '/ci-dashboard/';
    case 'production':
    case 'development':
    default:
      return '/';
  }
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename={getBasename()}>
      <HeroUIProvider>
        <ToastProvider placement={'top-center'} toastOffset={60} />
        <Provider>
          <App />
        </Provider>
      </HeroUIProvider>
    </BrowserRouter>
  </React.StrictMode>
);
