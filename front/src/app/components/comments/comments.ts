import { Component,input } from '@angular/core';
import { Comment } from '../../models/comment.model';

@Component({
  imports: [],
  selector: 'app-comments',
  styleUrl: './comments.css',
  templateUrl: './comments.html',
})
export class Comments {


  commentId = input.required<string>();
}

