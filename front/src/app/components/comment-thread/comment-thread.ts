import { Component, computed, inject, input, signal } from '@angular/core';
import { Comment } from "../../models/comment.model";
import { CommentNode as CommentNodeComponent } from '../comment-node/comment-node';
import { CommentApiService } from '../../services/comment-api.service';

  export type CommentNode = 
  {
    comment: Comment,
    children: CommentNode[],
    depth: number | undefined,
  };
  
@Component({
  imports: [ CommentNodeComponent],
  selector: 'app-comment-thread',
  styleUrl: './comment-thread.css',
  templateUrl: './comment-thread.html',
})
export class CommentThread {
  private readonly commentApi = inject(CommentApiService);
  commentThread = input.required<Comment['publicationId'][]>();
  debateId = input.required<string>();
  comments = signal<Comment[]>([]);

  loading = signal(true);

  commentTree = computed<CommentNode[]>( () =>
    {
      const tree : CommentNode[] = [];
      for(let c of this.comments())
      {
        const newNode : CommentNode = { comment: c, children: [], depth: undefined};
        if(c.parentId === this.debateId()) newNode.depth = 0;
        tree.push( newNode);
      };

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
      
    } finally
    {

    };
  }
}
