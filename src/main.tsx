import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import AppV2 from './v2/AppV2.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';

const V2_FLAG = 'patrimonial_v2_ui';

function Root() {
  const [isV2, setIsV2] = useState(
    () => localStorage.getItem(V2_FLAG) === 'true',
  );

  const switchToV2 = () => {
    localStorage.setItem(V2_FLAG, 'true');
    setIsV2(true);
  };

  const switchToV1 = () => {
    localStorage.removeItem(V2_FLAG);
    setIsV2(false);
  };

  return (
    <ThemeProvider>
      {isV2
        ? <AppV2 onSwitchToV1={switchToV1} />
        : <App onSwitchToV2={switchToV2} />
      }
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
