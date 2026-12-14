import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Comment } from "../../models/comment.model";
import { CommentNode as CommentNodeComponent } from '../comment-node/comment-node';
import { CommentApiService } from '../../services/comment-api.service';
import { CommentNode } from '../../models/commentNode.model';
import { ErrorService } from '../../services/error.service';
import { ErrorList } from '../error-list/error-list';
import { ARGUMENTS_SCOPE, ArgumentApiService } from '../../services/argument-api.service';
import { ArgumentCard } from '../argument-card/argument-card';
import { MergedArgument } from '../../models/mergedArgument.model';

type ArgumentWithComments = { argument: MergedArgument, comments: Comment[] };

/** Une colonne du fil : soit un argument fusionné (avec les réponses à ses commentaires), soit un commentaire racine. */
type Thread =
  | { kind: 'argument', key: string, item: ArgumentWithComments, replies: CommentNode[] }
  | { kind: 'comment', key: string, node: CommentNode };

/** Intervalle de relecture des arguments : la fusion des commentaires tourne périodiquement côté back. */
export const ARGUMENTS_REFRESH_MS = 5 * 60 * 1000;

/** Scope des erreurs de chargement des commentaires du fil dans ErrorService. */
export const COMMENTS_SCOPE = 'comments';

@Component({
  imports: [ CommentNodeComponent, ArgumentCard, ErrorList],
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

  readonly argumentsWithComments = computed<ArgumentWithComments[]>(() => {
    const byId = new Map<Comment['publicationId'], Comment>();
    for (const comment of this.comments()) {
      byId.set(comment.publicationId, comment);
    }
    return this.arguments().map((argument) => ({
      argument,
      comments: argument.publicationIds
        .map((id) => byId.get(id))
        .filter((c): c is Comment => c !== undefined),
    }));
  });

  readonly threads = computed<Thread[]>(() => {
    const tree = this.commentTree();
    const roots = tree.filter((node) => node.depth === 0);

    // Index des nœuds par id, pour retrouver les réponses d'un commentaire fusionné.
    const nodeById = new Map<Comment['publicationId'], CommentNode>();
    for (const node of tree) {
      nodeById.set(node.comment.publicationId, node);
    }

    // Commentaire chargé -> argument qui l'a fusionné.
    const argumentByCommentId = new Map<Comment['publicationId'], ArgumentWithComments>();
    for (const item of this.argumentsWithComments()) {
      for (const comment of item.comments) {
        argumentByCommentId.set(comment.publicationId, item);
      }
    }

    const threads: Thread[] = [];
    const emitted = new Set<ArgumentWithComments>();
    for (const root of roots) {
      const item = argumentByCommentId.get(root.comment.publicationId);
      if (!item) {
        threads.push({ kind: 'comment', key: root.comment.publicationId, node: root });
        continue;
      }
      // L'argument prend la place de la première racine fusionnée ; les suivantes sont sautées.
      if (emitted.has(item)) continue;
      emitted.add(item);
      const replies = item.comments.flatMap((c) => nodeById.get(c.publicationId)?.children ?? []);
      threads.push({ kind: 'argument', key: item.argument.argumentId, item, replies });
    }
    return threads;
  });

  constructor() {
    // Charge les arguments du débat tout de suite, puis toutes les ARGUMENTS_REFRESH_MS.
    // onCleanup arrête la minuterie quand le composant disparaît ou quand debateId change.
    effect((onCleanup) => {
      const debateId = this.debateId();
      // L'effect ne doit dépendre que de debateId : getArguments lit des signaux du service, untracked évite qu'il soit relancé à chaque réponse (boucle de requêtes).
      untracked(() => void this.argumentApi.getArguments(debateId));
      const timerId = setInterval(() => void this.argumentApi.getArguments(debateId), ARGUMENTS_REFRESH_MS);
      onCleanup(() => clearInterval(timerId));
    });
  }

  loading = signal(true);

  commentTree = computed<CommentNode[]>( () =>
    {
      const tree : CommentNode[] = [];
      for(let c of this.comments())
      {
        const newNode : CommentNode = { comment: c, children: [], depth: undefined};
        if(c.parentId === this.debateId()) newNode.depth = 0;
        tree.push( newNode);
      }

      for(let c of this.comments())
      {
        const currentNode = tree.find((value) => value.comment.publicationId === c.publicationId);
        const parentNode = tree.find((value) => value.comment.publicationId === c.parentId);
        if(currentNode)
        {
          if(parentNode)
          {
            // currentNode.depth = parentNode.depth +1;
            parentNode.children.push(currentNode);
          }
        }
      }
      return tree;
    }
  );

  //currentCommentPage = signal<Number>(0);
  //currentlyShownComments = signal<Number>(0);

  async ngOnInit(): Promise<void>
  {
    try {
      for(let commentId of this.commentThread())
      {
        const newComment = await this.commentApi.getById(commentId);
        this.comments.update( (value) => ([...value, newComment]));
      }
    } catch (error) {
      this.errors.report(error, COMMENTS_SCOPE, "Les commentaires n'ont pas pu être chargés.");
    }
  }
}
