// Genera la build portátil de Windows en macOS o Linux sin depender de la
// descompresión interna de electron-packager (que falla en algunos entornos).
// Descarga el Electron de Windows (usa la caché si ya está) y arma la carpeta
// con el ejecutable renombrado y el código de la aplicación.
const { downloadArtifact } = require('@electron/get');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const version = require('electron/package.json').version;
const nombreApp = 'Control Docente';
const salida = path.join(__dirname, 'dist', `${nombreApp}-win32-x64`);

async function main() {
  console.log(`Obteniendo Electron ${version} para win32-x64...`);
  const zip = await downloadArtifact({
    version,
    platform: 'win32',
    arch: 'x64',
    artifactName: 'electron'
  });

  console.log('Extrayendo...');
  fs.rmSync(salida, { recursive: true, force: true });
  fs.mkdirSync(salida, { recursive: true });
  execFileSync('unzip', ['-q', zip, '-d', salida]);

  fs.renameSync(path.join(salida, 'electron.exe'), path.join(salida, `${nombreApp}.exe`));

  const destinoApp = path.join(salida, 'resources', 'app');
  fs.mkdirSync(destinoApp, { recursive: true });
  for (const archivo of ['main.js', 'package.json', 'icono.png']) {
    fs.copyFileSync(path.join(__dirname, archivo), path.join(destinoApp, archivo));
  }

  console.log('Listo: ' + salida);
  console.log('Comprime esa carpeta en un ZIP y pásala a la PC con Windows.');
}

main().catch(err => {
  console.error('Falló la generación:', err.message);
  process.exit(1);
});
