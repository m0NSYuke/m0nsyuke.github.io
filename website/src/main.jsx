import React from 'react';
import {createRoot} from 'react-dom/client';
import '@fontsource-variable/instrument-sans/index.css';
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/generated-serif-extra.css';
import './styles/layout.css';
import './styles/home.css';
import './styles/pages.css';
import './styles/projects.css';
import './styles/refine.css';
import './styles/type.css';
import {App} from './App.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App/>
  </React.StrictMode>,
);
