import { spawn } from 'child_process';
import { existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const srcPath = join(__dirname, 'src', 'index.ts');

if (!existsSync(srcPath)) {
  console.error('❌ Arquivo src/index.ts não encontrado');
  process.exit(1);
}

console.log('🚀 Iniciando servidor de desenvolvimento...\n');

// Tentar tsx primeiro, depois ts-node como fallback
const tryTsx = () => {
  const tsx = spawn('npx', ['tsx', 'watch', srcPath], {
    stdio: 'inherit',
    shell: true
  });

  tsx.on('error', (err) => {
    console.error('❌ Erro ao usar tsx:', err.message);
    console.log('🔄 Tentando ts-node...\n');
    tryTsNode();
  });

  tsx.on('exit', (code) => {
    if (code !== 0) {
      console.log('🔄 tsx falhou, tentando ts-node...\n');
      tryTsNode();
    }
  });
};

const tryTsNode = () => {
  const tsNode = spawn('npx', ['ts-node', '--esm', srcPath], {
    stdio: 'inherit',
    shell: true
  });

  tsNode.on('error', (err) => {
    console.error('❌ Erro ao usar ts-node:', err.message);
    console.log('💡 Tente executar: npm run build && npm start');
    process.exit(1);
  });

  tsNode.on('exit', (code) => {
    if (code !== 0) {
      console.log('💡 Desenvolvimento falhou. Tente: npm run build && npm start');
      process.exit(code);
    }
  });
};

// Instalar dependências se necessário
console.log('📦 Verificando dependências...');
const install = spawn('npm', ['install'], {
  stdio: 'pipe',
  shell: true
});

install.on('close', (code) => {
  if (code === 0) {
    console.log('✅ Dependências verificadas\n');
    tryTsx();
  } else {
    console.error('❌ Erro ao instalar dependências');
    process.exit(1);
  }
});