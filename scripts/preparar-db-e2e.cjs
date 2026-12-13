// Copia db.json a .tmp/db.e2e.json para que las pruebas E2E siempre partan de los mismos datos.
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
fs.mkdirSync(path.join(raiz, '.tmp'), { recursive: true });
fs.copyFileSync(path.join(raiz, 'db.json'), path.join(raiz, '.tmp', 'db.e2e.json'));
console.log('Base de datos E2E lista en .tmp/db.e2e.json');
