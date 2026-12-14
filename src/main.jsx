// @ts-check
import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App, { loadInitialRoutes } from './App.jsx';
// The site's three fonts, served from the site in the weights it uses, Latin only (Phase 8): no
// render-blocking request to Google Fonts, which held up the first paint by about 780 ms on a phone.
import '@fontsource/space-grotesk/latin-400.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-600.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root element to render into.');

// A page the build prerendered (Phase 9) arrives with its content in #root and is hydrated; the shell
// that serves every other address (spa.html) arrives empty and is rendered.
const prebuilt = root.firstElementChild !== null;
// Resolve a split initial page before hydrateRoot: the prebuilt content remains on screen while
// its module loads, and session/capability updates cannot interrupt its initial hydration.
const initialRoutes = prebuilt ? loadInitialRoutes(window.location.pathname) : Promise.resolve(undefined);
void initialRoutes.then((resolved) => {
  const app = (
    <React.StrictMode>
      <App initialRoutes={resolved} />
    </React.StrictMode>
  );
  if (prebuilt) hydrateRoot(root, app);
  else createRoot(root).render(app);
});
