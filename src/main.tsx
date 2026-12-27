import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './i18n'
import { ThemeProvider } from './contexts/ThemeContext'
import { TANITIM } from './demo'

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

const root = ReactDOM.createRoot(rootElement);

async function start() {
  if (TANITIM) {
    const ekran = new URLSearchParams(window.location.search).get('ekran');
    if (!ekran && window.innerWidth >= 1000) {
      const { default: PhoneShell } = await import('./demo/PhoneShell');
      root.render(<PhoneShell />);
      return;
    }
    // Telefon çerçevesinin içinde kaydırma çubuğu görünmesin
    if (ekran) document.documentElement.classList.add('cerceve');
    if (ekran === 'gonullu') {
      const { enterAsVolunteer } = await import('./demo/demoApi');
      enterAsVolunteer();
    }
  }
  root.render(
    <StrictMode>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </StrictMode>
  );
}

start();
