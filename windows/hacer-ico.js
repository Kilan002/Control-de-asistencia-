// Construye un icono .ico de Windows envolviendo un PNG ya existente.
// El formato .ico admite datos PNG directamente (Windows Vista en adelante),
// así que solo hay que anteponer la cabecera ICONDIR + ICONDIRENTRY.
const fs = require('fs');

const pngPath = process.argv[2] || 'icono.png';
const icoPath = process.argv[3] || 'icono.ico';
const png = fs.readFileSync(pngPath);

// Lee el ancho y alto del PNG (bytes 16-23 del encabezado IHDR).
const ancho = png.readUInt32BE(16);
const alto = png.readUInt32BE(20);
const dim = v => (v >= 256 ? 0 : v); // 0 significa 256 en el formato .ico

const iconDir = Buffer.alloc(6);
iconDir.writeUInt16LE(0, 0); // reservado
iconDir.writeUInt16LE(1, 2); // tipo 1 = icono
iconDir.writeUInt16LE(1, 4); // número de imágenes

const entrada = Buffer.alloc(16);
entrada.writeUInt8(dim(ancho), 0);
entrada.writeUInt8(dim(alto), 1);
entrada.writeUInt8(0, 2);  // colores de paleta
entrada.writeUInt8(0, 3);  // reservado
entrada.writeUInt16LE(1, 4);  // planos de color
entrada.writeUInt16LE(32, 6); // bits por pixel
entrada.writeUInt32LE(png.length, 8); // tamaño de los datos
entrada.writeUInt32LE(6 + 16, 12);    // desplazamiento a los datos

fs.writeFileSync(icoPath, Buffer.concat([iconDir, entrada, png]));
console.log('ICO creado ' + icoPath + ' (' + ancho + 'x' + alto + ')');
