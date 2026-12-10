import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Comment } from "../../models/comment.model";
import { CommentNode as CommentNodeComponent } from '../comment-node/comment-node';
import { CommentApiService } from '../../services/comment-api.service';
import { CommentNode } from '../../models/commentNode.model';
import { ArgumentApiService } from '../../services/argument-api.service';
import { ArgumentCard } from '../argument-card/argument-card';
import { MergedArgument } from '../../models/mergedArgument.model';

type ArgumentWithComments = { argument: MergedArgument, comments: Comment[] };

/** Intervalle de relecture des arguments : la fusion des commentaires tourne périodiquement côté back. */
export const ARGUMENTS_REFRESH_MS = 5 * 60 * 1000;


@Component({
  imports: [ CommentNodeComponent, ArgumentCard],
  selector: 'app-comment-thread',
  styleUrl: './comment-thread.css',
  templateUrl: './comment-thread.html',
})
export class CommentThread {
  private readonly commentApi = inject(CommentApiService);
  private readonly argumentApi = inject(ArgumentApiService);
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

  constructor() {
    // Charge les arguments du débat tout de suite, puis toutes les ARGUMENTS_REFRESH_MS.
    // onCleanup arrête la minuterie quand le composant disparaît ou quand debateId change.
    effect((onCleanup) => {
      const debateId = this.debateId();
      void this.argumentApi.getArguments(debateId);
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
      console.log(this.commentTree());
    } catch (error) {
      console.error(error);
    } finally
    {

    }
  }
}
