'use strict';
// Imagens da capa; os catálogos são carregados do MySQL pela API.
const fotosDaCapa = [
  { arquivo: 'picape-prata.webp', guia: 'suspensao', descricao: 'Picape prata rebaixada, vista de frente e de lado.' },
  { arquivo: 'motor-turbo.jpg', guia: 'turbo', descricao: 'Detalhe da turbina, da tubulação e das conexões azuis no cofre do motor.' },
  { arquivo: '', guia: '', descricao: '' },
  { arquivo: '', guia: '', descricao: '' }
];
window.GaragemDados = { fotosDaCapa };
