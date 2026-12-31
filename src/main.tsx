import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@fontsource/anton/latin-400.css';
import '@fontsource-variable/roboto/index.css';
import '@tensorpass/aiconnect-react/styles.css';
import './styles.css';
import { App } from './App.tsx';

const siteKey: string | undefined = import.meta.env.VITE_TENSORPASS_SITE_KEY || undefined;
const client = new AiConnect({ signInCallback: `${import.meta.env.BASE_URL}callback.html`, ...(siteKey && { siteKey }) });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AiConnectProvider client={client} locale="en">
      <App />
    </AiConnectProvider>
  </StrictMode>,
);
