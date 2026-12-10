#!/usr/bin/env node
// 🦉 ag — le CLI Git interactif d'Agora.
//
//   ag                → menu interactif
//   ag <commande> […] → lance directement une action (voir `ag help`)
//
// Ce fichier ne fait que vérifier la version de Node avant de charger le reste :
// avec un Node trop ancien, le code moderne planterait sans message clair.

const MIN_NODE = 20;
const major = Number(process.versions.node.split('.')[0]);

if (major < MIN_NODE) {
  console.error(
    `\n  🦉 ag a besoin de Node.js ${MIN_NODE} ou plus récent (tu as la ${process.versions.node}).\n` +
      '  Mets Node à jour : https://nodejs.org (ou nvm / fnm / volta), puis relance ag.\n',
  );
  process.exit(1);
}

import('../src/app/main.js').then(({ main }) => main(process.argv.slice(2)));
