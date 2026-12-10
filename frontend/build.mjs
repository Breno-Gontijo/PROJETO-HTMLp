// Gera o front-end pronto para uso em ../public (JavaScript + CSS minificados).
// Uso: npm install && npm run build   (ou: npm run watch durante o desenvolvimento)
import { build, context } from 'esbuild';
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const saida = path.join(aqui, '..', 'public');
const observar = process.argv.includes('--watch');

rmSync(path.join(saida, 'assets'), { recursive: true, force: true });
mkdirSync(path.join(saida, 'assets'), { recursive: true });
copyFileSync(path.join(aqui, 'index.html'), path.join(saida, 'index.html'));

const opcoes = {
    entryPoints: { app: path.join(aqui, 'src', 'main.jsx') },
    outdir: path.join(saida, 'assets'),
    bundle: true,
    minify: !observar,
    sourcemap: observar,
    jsx: 'automatic',
    format: 'esm',
    target: ['es2020'],
    loader: { '.jsx': 'jsx' },
    define: { 'process.env.NODE_ENV': observar ? '"development"' : '"production"' },
    logLevel: 'info'
};

if (observar) {
    const ctx = await context(opcoes);
    await ctx.watch();
    console.log('Observando alterações em src/ ...');
} else {
    await build(opcoes);
}
