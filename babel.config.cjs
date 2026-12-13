// Babel solo lo usa Jest para entender JSX y módulos ES. Vite trae su propio compilador.
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};
