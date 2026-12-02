import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-settings-privacy',
  templateUrl: './privacy.html',
})
export class Privacy {
  protected readonly options = [
    {
      title: 'Afficher mes débats publiés',
      hint: 'Visibles dans l’onglet « Débats » de mon profil.',
    },
    {
      title: 'Afficher mes commentaires',
      hint: 'Visibles dans l’onglet « Commentaires » de mon profil.',
    },
    { title: 'Afficher mes forums rejoints', hint: 'Liste affichée dans le bloc d’activité.' },
    {
      title: 'Afficher mes trophées',
      hint: 'Les trophées débloqués restent visibles par les autres membres.',
    },
    { title: 'Afficher mon ancienneté', hint: 'Date d’inscription et durée de présence.' },
    {
      title: 'Apparaître dans les résultats de recherche',
      hint: 'Mon pseudo peut être trouvé depuis la barre de recherche.',
    },
    {
      title: 'Afficher la répartition de mes avis',
      hint: 'Part de vos avis « pour », « nuancé » et « contre » sur votre profil.',
    },
    {
      title: 'Indexation par les moteurs de recherche',
      hint: 'Votre profil peut apparaître dans Google et les autres moteurs.',
    },
  ];
}
