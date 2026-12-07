import { Component, input } from '@angular/core';
import { Comment } from '../comment/comment';
import { CommentNode as CommentNodeModel } from '../../models/commentNode.model';

@Component({
  imports: [Comment],
  selector: 'app-comment-node',
  styleUrl: './comment-node.css',
  templateUrl: './comment-node.html',
})
export class CommentNode {
  commentNode = input.required<CommentNodeModel>();
  depth = input.required<number>();
  tree = input.required<CommentNodeModel[]>();
  
  async ngOnInit(): Promise<void>
  {
    console.log(`${this.commentNode().comment} : ${this.commentNode().depth} (${this.commentNode().children})`);
  }
}
