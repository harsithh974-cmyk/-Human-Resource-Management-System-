/* ==========================================================================
   DAYFLOW HRMS - React Entry Point
   ========================================================================== */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import '../css/main.css';
import '../css/components.css';
import '../css/dashboard.css';
import '../css/profile.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
