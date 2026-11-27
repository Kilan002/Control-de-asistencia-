function passwordValida(password) {
  return typeof password === 'string' &&
    password.length >= 6 &&
    Buffer.byteLength(password, 'utf8') <= 72;
}

const mensajePassword = 'La contraseña debe tener al menos 6 caracteres y ocupar como máximo 72 bytes en UTF-8.';

module.exports = { passwordValida, mensajePassword };
