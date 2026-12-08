import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {installResizeObserverGuard} from './utils/resizeObserverGuard';

if (typeof window !== 'undefined') {
  installResizeObserverGuard(window);
}

createRoot(document.getElementById('root')!).render(<App />);
