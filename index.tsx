
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  console.error("Critical Error: #root element not found in DOM.");
} else {
  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (error) {
    console.error("Render Error:", error);
    rootElement.innerHTML = `
      <div style="padding: 40px; color: white; font-family: sans-serif; text-align: center;">
        <h1 style="color: #a855f7;">Initialization Failed</h1>
        <p style="color: #64748b;">The application encountered an error during startup.</p>
        <pre style="background: #1e1b4b; padding: 20px; border-radius: 12px; text-align: left; overflow: auto; max-width: 100%; font-size: 12px;">${error instanceof Error ? error.stack : 'Unknown Error'}</pre>
        <button onclick="window.location.reload()" style="background: #7c3aed; color: white; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; font-weight: bold; margin-top: 20px;">Retry App Load</button>
      </div>
    `;
  }
}
