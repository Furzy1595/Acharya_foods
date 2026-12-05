import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import './styles.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Built pages arrive as finished HTML and are brought to life; in development the page starts empty.
if (root.hasChildNodes() && root.firstChild?.nodeType === Node.ELEMENT_NODE) hydrateRoot(root, app);
else createRoot(root).render(app);
