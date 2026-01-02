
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
    console.error("App Crash during render:", error);
    rootElement.innerHTML = `
      <div style="padding: 40px; color: white; font-family: sans-serif; text-align: center; height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; background: #080112;">
        <h1 style="color: #a855f7; font-size: 24px; margin-bottom: 10px;">TheD: Launch Failed</h1>
        <p style="color: #64748b; margin-bottom: 20px;">The neural engine encountered a fatal error during initialization.</p>
        <pre style="background: #1e1b4b; padding: 20px; border-radius: 12px; text-align: left; overflow: auto; max-width: 90%; font-size: 11px; border: 1px solid rgba(255,255,255,0.1); color: #94a3b8;">${error instanceof Error ? error.message : 'Unknown Initialization Error'}</pre>
        <button onclick="window.location.reload()" style="background: #7c3aed; color: white; border: none; padding: 12px 24px; border-radius: 20px; cursor: pointer; font-weight: bold; margin-top: 30px; box-shadow: 0 10px 20px rgba(124, 58, 237, 0.3);">Re-initialize Connection</button>
      </div>
    `;
  }
}
