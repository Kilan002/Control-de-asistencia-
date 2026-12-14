// Construye un icono .ico de Windows con varias medidas a partir de un PNG.
// El formato .ico admite datos PNG directamente (Windows Vista en adelante).
// Para redimensionar usa "sips" (incluido en macOS). Si no está disponible,
// genera un .ico de una sola medida (256) con el PNG original.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const pngPath = process.argv[2] || path.join(__dirname, 'icono.png');
const icoPath = process.argv[3] || path.join(__dirname, 'icono.ico');
const medidas = [16, 24, 32, 48, 64, 128, 256];

function haySips() {
  try {
    execFileSync('sips', ['--version'], { stdio: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
}

const imagenes = [];

if (haySips()) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ico-'));
  for (const m of medidas) {
    const destino = path.join(tmp, `i${m}.png`);
    execFileSync('sips', ['-z', String(m), String(m), pngPath, '--out', destino], { stdio: 'ignore' });
    imagenes.push({ medida: m, datos: fs.readFileSync(destino) });
  }
} else {
  const png = fs.readFileSync(pngPath);
  imagenes.push({ medida: png.readUInt32BE(16), datos: png });
}

const total = imagenes.length;
const iconDir = Buffer.alloc(6);
iconDir.writeUInt16LE(0, 0); // reservado
iconDir.writeUInt16LE(1, 2); // tipo 1 = icono
iconDir.writeUInt16LE(total, 4); // número de imágenes

const entradas = Buffer.alloc(16 * total);
const cuerpos = [];
let desplazamiento = 6 + 16 * total;

imagenes.forEach((img, i) => {
  const e = i * 16;
  const d = img.medida >= 256 ? 0 : img.medida; // 0 significa 256 en el formato .ico
  entradas.writeUInt8(d, e + 0);
  entradas.writeUInt8(d, e + 1);
  entradas.writeUInt8(0, e + 2);  // colores de paleta
  entradas.writeUInt8(0, e + 3);  // reservado
  entradas.writeUInt16LE(1, e + 4);  // planos de color
  entradas.writeUInt16LE(32, e + 6); // bits por pixel
  entradas.writeUInt32LE(img.datos.length, e + 8);
  entradas.writeUInt32LE(desplazamiento, e + 12);
  desplazamiento += img.datos.length;
  cuerpos.push(img.datos);
});

fs.writeFileSync(icoPath, Buffer.concat([iconDir, entradas, ...cuerpos]));
console.log('ICO creado ' + icoPath + ' con ' + total + ' medidas: ' + imagenes.map(i => i.medida).join(', '));
