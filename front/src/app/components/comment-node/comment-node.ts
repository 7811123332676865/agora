import { Component, input } from '@angular/core';
import { CommentNode as CommentNodeType } from '../comment-thread/comment-thread';
import { Comment } from '../comment/comment';

@Component({
  imports: [Comment],
  selector: 'app-comment-node',
  styleUrl: './comment-node.css',
  templateUrl: './comment-node.html',
})
export class CommentNode {
  commentNode = input.required<CommentNodeType>();
  depth = input.required<number>();
  tree = input.required<CommentNodeType[]>();
  
  async ngOnInit(): Promise<void>
  {
    console.log(`${this.commentNode().comment} : ${this.commentNode().depth} (${this.commentNode().children})`);
  }
}
