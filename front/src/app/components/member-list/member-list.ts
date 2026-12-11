import { Component, input } from '@angular/core';
import { UserSummary } from '../../models/user.model';

@Component({
  selector: 'app-member-list',
  templateUrl: './member-list.html',
})
export class MemberList {
  readonly members = input.required<UserSummary[]>();
  readonly empty = input.required<string>();
}
