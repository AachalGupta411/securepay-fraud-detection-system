import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import App from './App.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { LiveDataProvider } from './context/LiveDataContext.jsx';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <LiveDataProvider>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              className: '!rounded-xl !shadow-card !text-sm',
            }}
          />
        </LiveDataProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
