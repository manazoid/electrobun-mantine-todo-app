import { readdirSync, writeFileSync } from 'fs';
import { join, basename, extname } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const migrationsDir = join(__dirname, '../src/migrations');
const barrelFile = join(migrationsDir, 'index.ts');

const files = readdirSync(migrationsDir);
const migrationFiles = files.filter(f => f !== 'index.ts' && (f.endsWith('.ts') || f.endsWith('.js')));

let content = '';
migrationFiles.forEach(file => {
  const name = basename(file, extname(file));
  content += `export * from './${name}';\n`;
});

writeFileSync(barrelFile, content);
console.log('✅ Migrations barrel updated');
