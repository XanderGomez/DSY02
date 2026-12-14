/**
 * @file main.tsx
 * @brief Source module for src functionality.
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import CloudApp from './CloudApp';
import './renderer/styles/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');
const root = createRoot(rootElement);
root.render(<React.StrictMode><CloudApp /></React.StrictMode>);
