// build-openclaw-plugin-manifest.mjs
// Node.js script to copy openclaw.plugin.json to dist/ (and build/ if needed)



import { promises as fs } from 'fs';
import path from 'path';

// Corrigir: garantir que o script sempre use o diretório do próprio arquivo, normalizando para Windows
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const root = path.dirname(__filename);
const manifest = path.join(root, 'openclaw.plugin.json');
const dist = path.join(root, 'dist', 'openclaw.plugin.json');
const build = path.join(root, 'build', 'openclaw.plugin.json');

async function ensureManifestExists() {
  try {
    await fs.access(manifest);
    return true;
  } catch {
    console.error('Manifest openclaw.plugin.json não encontrado no diretório do pacote:', manifest);
    process.exit(1);
  }
}

async function copyManifest() {
  await ensureManifestExists();
  try {
    // Copy to dist/
    await fs.copyFile(manifest, dist);
    console.log('Copied openclaw.plugin.json to dist/');
    // Copy to build/ if build/ exists
    try {
      await fs.access(path.join(root, 'build'));
      await fs.copyFile(manifest, build);
      console.log('Copied openclaw.plugin.json to build/');
    } catch {
      // build/ does not exist, skip
    }
  } catch (err) {
    console.error('Error copying openclaw.plugin.json:', err);
    process.exit(1);
  }
}

copyManifest();
