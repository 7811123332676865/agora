import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserBadge } from '../../models/badge.model';
import { Debate } from '../../models/debate.model';
import { Forum } from '../../models/forum.model';
import { User, UserSummary } from '../../models/user.model';
import { CommentApiService } from '../../services/comment-api.service';
import { DebateApiService } from '../../services/debate-api.service';
import { ForumApiService } from '../../services/forum-api.service';
import { UserApiService } from '../../services/user-api.service';
import { Avatar } from '../avatar/avatar';
import { Badges } from '../badges/badges';
import { Comment as CommentComponent } from '../comment/comment';
import { DebateCard } from '../debate/debate';
import { MemberList } from '../member-list/member-list';
import { Modal } from '../modal/modal';
import { ProfileInfo } from '../profile-info/profile-info';
import { ProfileComment, ProfileSidebar } from '../profile-sidebar/profile-sidebar';
import { ReportProfile } from '../report-profile/report-profile';

type Tab = 'debates' | 'comments';

const newestFirst = (a: { createdAt: Date }, b: { createdAt: Date }) =>
  b.createdAt.getTime() - a.createdAt.getTime();

@Component({
  imports: [
    Avatar,
    Badges,
    CommentComponent,
    DatePipe,
    DebateCard,
    MemberList,
    Modal,
    ProfileInfo,
    ProfileSidebar,
    ReportProfile,
    RouterLink,
  ],
  selector: 'app-profile',
  // Prend toute la place laissée par la side-navbar dans la rangée flex du layout
  host: { class: 'flex min-w-0 flex-1 flex-col' },
  templateUrl: './profile.html',
})
export class Profile {
  private readonly userApi = inject(UserApiService);
  private readonly debateApi = inject(DebateApiService);
  private readonly commentApi = inject(CommentApiService);
  private readonly forumApi = inject(ForumApiService);

  protected readonly user = signal<User | undefined>(undefined);
  protected readonly badges = signal<UserBadge[]>([]);
  protected readonly followers = signal<UserSummary[]>([]);
  protected readonly following = signal<UserSummary[]>([]);
  protected readonly debates = signal<Debate[]>([]);
  protected readonly comments = signal<ProfileComment[]>([]);
  protected readonly forums = signal<Forum[]>([]);

  protected readonly tabs: { id: Tab; label: string }[] = [
    { id: 'debates', label: 'Débats' },
    { id: 'comments', label: 'Commentaires' },
  ];
  protected readonly tab = signal<Tab>('debates');
  protected readonly modal = signal<'info' | 'report' | 'followers' | 'following' | null>(null);

  async ngOnInit(): Promise<void> {
    const id = this.userApi.currentUserId;
    const [user, badges, followers, following, debates, comments, forums] = await Promise.all([
      this.userApi.getById(id),
      this.userApi.getBadges(id),
      this.userApi.getFollowers(id),
      this.userApi.getFollowing(id),
      this.debateApi.getByAuthor(id),
      this.commentApi.getByAuthor(id),
      this.forumApi.getByMember(id),
    ]);

    const commentedDebates = await this.debateApi.getByComments(
      comments.map((c) => c.publicationId),
    );
    const commentedForums = await this.forumApi.getByIds([
      ...new Set(commentedDebates.map((d) => d.forumId)),
    ]);

    this.user.set(user);
    this.badges.set(badges);
    this.followers.set(followers);
    this.following.set(following);
    this.debates.set(debates.sort(newestFirst));
    this.forums.set(forums);
    this.comments.set(
      comments.sort(newestFirst).flatMap((comment) => {
        const debate = commentedDebates.find((d) => d.comments.includes(comment.publicationId));
        if (!debate) return [];
        const forum = commentedForums.find((f) => f.forumId === debate.forumId);
        return [{ comment, debate, forum }];
      }),
    );
  }
}
