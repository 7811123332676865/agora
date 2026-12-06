export type Picture = 
{
    picture_id: string,
    source: string,
    alt: string,
};


export type User = 
{
    debater_id: string,
    email: string,
    username: string,
    registered_at: Date,
    email_verified_at: Date,
    password_hash: string,
    last_login_at: Date,
    updated_at: Date,
    deleted_at: Date | undefined,
};


export type Comment = 
{
    publication_id: string,
    text: string,
    relevance_score: number,
    parent_id: string,
    author_id: string,
    created_at: Date,
    updated_at: Date,
    deleted_at: Date |undefined,
    created_by: User,
};

export type Debate = 
{
    publication_id: string,
    topic: string,
    description: string,
    summary: string | undefined,
    summary_timer: Date | undefined,
    share_count: number,
    closed_at: Date | undefined,
    forum_id: string,
    comments: Comment[],
    pictures: Picture[],
    created_at: Date,
    updated_at: Date,
    deleted_at: Date | undefined,
    created_by: User,
};

export type Forum = {
  id: number;
  title: string;
  description: string;
  author: User;
  createdAt: string;
  forum_Picture : Picture;
  forum_Banner : Picture;
  debates: Debate[];
};



export type forum = [
  {
    "id": 1,
    "title": "Rénovation du centre-ville",
    "description": "Espace d'échange autour du projet de rénovation du centre-ville : circulation, commerces, espaces verts.",
    "author": {
      "id": 1,
      "username": "mairie_officiel"
    },
    "createdAt": "2026-11-02T09:00:00Z",
    "image": "/pastille-societe-debats.svg",
    "banniere": "/banniere-societe-debats.svg",
    "debates": [
      {
        "publication_id": "1",
        "topic": "Faut-il rendre la rue principale piétonne ?",
        "description": "Le projet prévoit de fermer la rue principale aux voitures. Quels avantages et quels inconvénients voyez-vous ?",
        "summary": "Les participants sont plutôt favorables, mais s'inquiètent des livraisons et du stationnement.",
        "summary_timer": "2026-11-10T14:20:00Z",
        "share_count": 12,
        "closed_at": null,
        "forum_id": "1",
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
        ],
        "pictures": ["rue-principale.jpg"],
        "created_at": "2026-11-03T14:20:00Z",
        "updated_at": "2026-11-03T14:20:00Z",
        "deleted_at": null,
        "created_by": "2"
      },
      {
        "publication_id": "2",
        "topic": "Quelle place pour les espaces verts sur la place du marché ?",
        "description": "La place du marché va être réaménagée. Arbres, pelouse, fontaine : vos idées ?",
        "summary": null,
        "summary_timer": null,
        "share_count": 4,
        "closed_at": null,
        "forum_id": "1",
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
        ],
        "pictures": [],
        "created_at": "2026-11-05T10:00:00Z",
        "updated_at": "2026-11-05T10:00:00Z",
        "deleted_at": null,
        "created_by": "6"
      }
    ]
  }
]