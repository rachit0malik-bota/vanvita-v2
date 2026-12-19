import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {VanvitaCmsProvider} from './context/VanvitaCmsContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <VanvitaCmsProvider>
    <App />
  </VanvitaCmsProvider>
);
