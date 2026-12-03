import { Component, inject, input, signal } from '@angular/core';
import { Comment as CommentModel } from "../../models/comment.model";
import { User } from '../../models/user.model';
import { UserApiService } from '../../services/user-api.service';
import { firstValueFrom } from 'rxjs';

@Component({
  imports: [],
  selector: 'app-comment',
  styleUrl: './comment.css',
  templateUrl: './comment.html',
})
export class Comment {
  private readonly userApi = inject(UserApiService);

  comment = input.required<CommentModel>();
  user = signal<User | undefined>(undefined);

  async ngOnInit() : Promise<void>
  {
    try 
    {
      this.user.set(await this.userApi.getById( this.comment().created_by) );
    } catch (error) 
    {
      
    } finally
    {

    }
  }
}
