import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-settings-notifications',
  templateUrl: './notifications.html',
})
export class Notifications {
  protected readonly options = [
    { title: 'Réponses à mes commentaires', hint: 'Quelqu’un répond à l’un de vos commentaires.' },
    {
      title: 'Fusion dans un argument',
      hint: 'L’un de vos commentaires est fusionné dans un argument.',
    },
    {
      title: 'Activité sur mes débats',
      hint: 'Nouveaux commentaires sur les débats que vous avez publiés.',
    },
    { title: 'Mentions', hint: 'Quelqu’un vous mentionne avec @pseudo.' },
    {
      title: 'Votes sur mes commentaires',
      hint: 'Vos commentaires reçoivent des votes de pertinence.',
    },
    {
      title: 'Décisions de modération',
      hint: 'Un de vos contenus est signalé, masqué ou rétabli.',
    },
    {
      title: 'Nouveaux débats dans mes forums',
      hint: 'Un débat est publié dans un forum rejoint.',
    },
    { title: 'Trophées débloqués', hint: 'Vous obtenez un nouveau trophée.' },
    { title: 'Débats tendances', hint: 'Débats populaires dans vos forums rejoints.' },
    {
      title: 'Résumé hebdomadaire',
      hint: 'Un récapitulatif de l’activité de vos forums chaque lundi.',
    },
  ];
}
