// Les commandes, rangées par catégorie : sert au menu, à l'aide et au routage `ag <commande>`.
// Pour ajouter une commande : créer src/commands/<nom>.js, puis l'ajouter dans un groupe ici.

import { clean } from '../commands/clean.js';
import { newBranch } from '../commands/new.js';
import { pullRequest } from '../commands/pr.js';
import { review } from '../commands/review.js';
import { save } from '../commands/save.js';
import { switchBranch } from '../commands/switch.js';
import { sync } from '../commands/sync.js';
import { helpPage } from './help.js';
import { setup } from './setup.js';

/**
 * @typedef {object} Command
 * @property {string} name       `ag <name>`
 * @property {string[]} aliases
 * @property {string} emoji
 * @property {string} label      libellé court, sous le titre de sa catégorie
 * @property {string} title      titre complet (en-tête de page, `ag <commande>`)
 * @property {string} usage      syntaxe dans l'aide
 * @property {string} desc       description dans l'aide
 * @property {Array<[string, string]>} [options]  arguments facultatifs, détaillés dans l'aide
 * @property {(arg?: string) => Promise<string | undefined | void>} run
 * @property {boolean} [hidden]  absente du menu, accessible en tapant `ag <name>`
 * @property {boolean} [menuOnly] dans le menu seulement (l'aide la présente déjà dans « Général »)
 * @property {boolean} [silent]  retour au menu sans ligne de résultat (plein écran fermé avec Échap)
 * @property {boolean} [readOnly] ne modifie pas le dépôt : autorisée même pendant un rebase…
 *
 * @typedef {{ title?: string, commands: Command[] }} Group
 */

/** @type {Group[]} */
export const GROUPS = [
  {
    title: 'Branches',
    commands: [
      {
        name: 'new',
        aliases: ['n', 'b'],
        emoji: '🌱',
        label: 'Nouvelle branche',
        title: 'Nouvelle branche',
        usage: 'new [type/nom]',
        desc: 'crée une branche depuis develop',
        options: [['type/nom', 'ex : feat/profil · sinon demandés']],
        run: (arg) => newBranch(arg),
      },
      {
        name: 'switch',
        aliases: ['sw', 'go'],
        emoji: '🔀',
        label: 'Switch',
        title: 'Switch de branche',
        usage: 'switch [nom]',
        desc: 'change de branche, nom partiel accepté',
        options: [['nom', 'exact ou partiel, ex : forum · sinon liste']],
        run: (arg) => switchBranch(arg),
      },
      {
        name: 'clean',
        aliases: ['cl'],
        emoji: '🧹',
        label: 'Supprimer les mergées',
        title: 'Supprimer les branches mergées',
        usage: 'clean',
        desc: 'supprime les branches déjà mergées',
        run: () => clean(),
      },
    ],
  },
  {
    title: 'Mon travail',
    commands: [
      {
        name: 'save',
        aliases: ['s', 'commit'],
        emoji: '💾',
        label: 'Commit & push',
        title: 'Commit & push',
        usage: 'save',
        desc: 'enregistre ton travail sur GitHub',
        run: () => save(),
      },
      {
        name: 'sync',
        aliases: ['sy', 'pull'],
        emoji: '🔄',
        label: 'Pull',
        title: 'Pull',
        usage: 'sync',
        desc: "récupère l'équipe et develop",
        run: () => sync(),
      },
    ],
  },
  {
    title: 'Pull Requests',
    commands: [
      {
        name: 'pr',
        aliases: ['p'],
        emoji: '🚀',
        label: 'Ouvrir une PR',
        title: 'Ouvrir une Pull Request',
        usage: 'pr',
        desc: 'ouvre une PR vers la bonne branche',
        run: () => pullRequest(),
      },
      {
        name: 'review',
        aliases: ['r', 'rv'],
        emoji: '👀',
        label: 'Review',
        title: 'Review des PR',
        usage: 'review [n°]',
        desc: 'relire, tester et merger les PR',
        options: [['n°', 'ex : 42 · sinon liste des PR']],
        run: (arg) => review(arg),
        readOnly: true, // le test en local vérifie lui-même
      },
    ],
  },
  {
    commands: [
      {
        name: 'config',
        aliases: ['setup', 'doctor'],
        emoji: '🔧',
        label: 'Config',
        title: 'Configuration',
        usage: 'config',
        desc: 'vérifie et répare la configuration',
        run: () => setup(),
        hidden: true,
        readOnly: true,
      },
      {
        name: 'help',
        aliases: ['aide'],
        emoji: '📖',
        label: 'Toutes les commandes',
        title: 'Toutes les commandes',
        usage: 'help',
        desc: 'cette aide',
        run: () => helpPage(),
        menuOnly: true,
        silent: true,
        readOnly: true,
      },
    ],
  },
];

export const COMMANDS = GROUPS.flatMap((g) => g.commands);

export const findCommand = (name) => COMMANDS.find((c) => c.name === name || c.aliases.includes(name));
