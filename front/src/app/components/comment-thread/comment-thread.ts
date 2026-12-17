import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Comment } from '../../models/comment.model';
import { CommentNode as CommentNodeComponent } from '../comment-node/comment-node';
import { COMMENTS_SCOPE, CommentApiService } from '../../services/comment-api.service';
import { ErrorService } from '../../services/error.service';
import { ErrorList } from '../error-list/error-list';
import { ARGUMENTS_SCOPE, ArgumentApiService } from '../../services/argument-api.service';
import { buildThreadTree } from '../../utils/build-thread-tree';

export const REJECTED_ARGUMENTS_MESSAGE =
  "Un argument reçu regroupe des commentaires de fils différents ou déjà fusionnés : il n'est pas affiché.";

/** Mêmes identifiants dans le même ordre (l'ordre de `rejected` suit celui des arguments : déterministe). */
function sameIds(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

@Component({
  imports: [CommentNodeComponent, ErrorList],
  selector: 'app-comment-thread',
  styleUrl: './comment-thread.css',
  templateUrl: './comment-thread.html',
})
export class CommentThread {
  private readonly commentApi = inject(CommentApiService);
  private readonly argumentApi = inject(ArgumentApiService);
  private readonly errors = inject(ErrorService);
  protected readonly argumentsScope = ARGUMENTS_SCOPE;
  protected readonly commentsScope = COMMENTS_SCOPE;
  commentThread = input.required<Comment['publicationId'][]>();
  debateId = input.required<string>();
  comments = signal<Comment[]>([]);
  readonly arguments = this.argumentApi.arguments;

  private readonly tree = computed(() =>
    buildThreadTree(this.comments(), this.arguments(), this.debateId()),
  );
  readonly threads = computed(() => this.tree().roots);
  // Arguments écartés par la validation (signalés par l'effect du constructeur).
  // Égalité par contenu : tree est recalculé à chaque commentaire chargé et produit un nouveau tableau ;
  // sans elle, l'effect re-signalerait (et re-logguerait) les mêmes arguments à chaque chargement progressif.
  protected readonly rejectedArguments = computed(() => this.tree().rejected, { equal: sameIds });

  constructor() {
    // Charge les arguments du débat à l'affichage et à chaque changement de debateId.
    effect(() => {
      const debateId = this.debateId();
      // untracked : l'effect ne dépend que de debateId ; getArguments lit des signaux du service
      // (sinon boucle de requêtes).
      untracked(() => void this.argumentApi.getArguments(debateId));
    });
    // Signale les arguments écartés par la validation. Le message est identique pour tous : ErrorService
    // les regroupe en une seule entrée (scope + message) et accumule les argumentId dans les détails
    // (un même détail n'est jamais ajouté deux fois). Le service d'arguments vide le scope à chaque succès,
    // donc l'erreur disparaît dès qu'un rechargement ne rejette plus rien.
    effect(() => {
      const rejected = this.rejectedArguments();
      // untracked : report() écrit dans le signal d'ErrorService ; l'effect ne dépend que de rejectedArguments.
      untracked(() => {
        for (const argumentId of rejected) {
          this.errors.report(argumentId, ARGUMENTS_SCOPE, REJECTED_ARGUMENTS_MESSAGE);
        }
      });
    });
  }

  loading = signal(true);

  //currentCommentPage = signal<Number>(0);
  //currentlyShownComments = signal<Number>(0);

  async ngOnInit(): Promise<void> {
    try {
      for (let commentId of this.commentThread()) {
        const newComment = await this.commentApi.getById(commentId);
        this.comments.update((value) => [...value, newComment]);
      }
    } catch (error) {
      this.errors.report(error, COMMENTS_SCOPE, "Les commentaires n'ont pas pu être chargés.");
    }
  }
}
