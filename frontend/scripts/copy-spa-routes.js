/**
 * Post-build SPA fallback helper for static hosts without server rewrite rules.
 * Copies dist/index.html into known client route directories so direct hits or
 * browser refreshes on /login, /register, /dashboard, /tasks, and /profile return 200.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const indexHtml = path.join(distDir, 'index.html');

const ROUTES = ['login', 'register', 'dashboard', 'tasks', 'profile'];

if (!fs.existsSync(indexHtml)) {
  console.error('dist/index.html not found. Run `vite build` first.');
  process.exit(1);
}

for (const route of ROUTES) {
  const targetDir = path.join(distDir, route);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.copyFileSync(indexHtml, path.join(targetDir, 'index.html'));
}

// Also provide 404.html fallback for static hosts that serve it on unknown paths.
fs.copyFileSync(indexHtml, path.join(distDir, '404.html'));
console.log(`Copied SPA index.html for routes: ${ROUTES.join(', ')}, and 404.html`);
