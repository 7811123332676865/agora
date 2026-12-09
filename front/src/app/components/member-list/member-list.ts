import { Component, input } from '@angular/core';
import { Member } from '../../models/user';

@Component({
  selector: 'app-member-list',
  templateUrl: './member-list.html',
})
export class MemberList {
  readonly members = input.required<Member[]>();
  readonly empty = input.required<string>();
}
