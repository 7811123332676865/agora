import { Component, input } from '@angular/core';
import { Comment } from '../comment/comment';
import { ArgumentCard } from '../argument-card/argument-card';
import { ThreadNode } from '../../models/threadNode.model';

@Component({
  imports: [Comment, ArgumentCard],
  selector: 'app-comment-node',
  styleUrl: './comment-node.css',
  templateUrl: './comment-node.html',
  // Profondeur exposée au CSS (data-depth et variable --depth).
  host: {
    '[attr.data-depth]': 'node().depth',
    '[style.--depth]': 'node().depth',
  },
})
export class CommentNode {
  node = input.required<ThreadNode>();
}
