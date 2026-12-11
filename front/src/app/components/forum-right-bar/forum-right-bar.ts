import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Forum } from '../../models/forum.model';

@Component({
  imports: [DatePipe],
  selector: 'app-forum-right-bar',
  styleUrl: './forum-right-bar.css',
  templateUrl: './forum-right-bar.html',
})
export class ForumRightBar {
  readonly forum = input.required<Forum>();
  readonly messagesCount = input.required<number>();
}



