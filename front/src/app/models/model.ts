export type Author = {
  id: number;
  username: string;
};

export type Comment = {
  id: number;
  content: string;
  author: Author;
  createdAt: string;
  replies: Comment[];
};

export type Debate = {
  id: number;
  title: string;
  content: string;
  author: Author;
  createdAt: string;
  comments: Comment[];
};

export type Forum = {
  id: number;
  title: string;
  description: string;
  author: Author;
  createdAt: string;
  debates: Debate[];
};



export const forum =[ {
  "id": 1,
  "title": "Rénovation du centre-ville",
  "description": "Espace d'échange autour du projet de rénovation du centre-ville : circulation, commerces, espaces verts.",
  "author": {
    "id": 1,
    "username": "mairie_officiel"
  },
  "createdAt": "2026-11-02T09:00:00Z",
  "debates": [
    {
      "id": 1,
      "title": "Faut-il rendre la rue principale piétonne ?",
      "content": "Le projet prévoit de fermer la rue principale aux voitures. Quels avantages et quels inconvénients voyez-vous ?",
      "author": {
        "id": 2,
        "username": "claire_d"
      },
      "createdAt": "2026-11-03T14:20:00Z",
      "comments": [
        {
          "id": 1,
          "content": "Très favorable : on pourrait enfin se promener sans bruit ni pollution.",
          "author": {
            "id": 3,
            "username": "marc_velo"
          },
          "createdAt": "2026-11-03T15:05:00Z",
          "replies": [
            {
              "id": 2,
              "content": "D'accord sur le principe, mais comment feront les livraisons pour les commerces ?",
              "author": {
                "id": 4,
                "username": "boulangerie_martin"
              },
              "createdAt": "2026-11-03T16:40:00Z",
              "replies": []
            }
          ]
        },
        {
          "id": 3,
          "content": "Il faudrait d'abord prévoir un parking relais à l'entrée de la ville.",
          "author": {
            "id": 5,
            "username": "julien_r"
          },
          "createdAt": "2026-11-04T08:15:00Z",
          "replies": []
        }
      ]
    },
    {
      "id": 2,
      "title": "Quelle place pour les espaces verts sur la place du marché ?",
      "content": "La place du marché va être réaménagée. Arbres, pelouse, fontaine : vos idées ?",
      "author": {
        "id": 6,
        "username": "sophie_jardins"
      },
      "createdAt": "2026-11-05T10:00:00Z",
      "comments": [
        {
          "id": 4,
          "content": "Des arbres en priorité, pour avoir de l'ombre l'été.",
          "author": {
            "id": 2,
            "username": "claire_d"
          },
          "createdAt": "2026-11-05T11:30:00Z",
          "replies": []
        },
        {
          "id": 5,
          "content": "Attention à garder assez de place pour les étals les jours de marché.",
          "author": {
            "id": 4,
            "username": "boulangerie_martin"
          },
          "createdAt": "2026-11-05T13:10:00Z",
          "replies": []
        }
      ]
    }
  ]
}]