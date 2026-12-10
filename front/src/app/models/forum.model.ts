import { User } from './user.model';
import { Picture } from './picture.model';

export type Forum = {
  forumId: string;
  title: string;
  description: string;
  author: User['debaterId'];
  createdAt: string;
  forumPicture : Picture;
  forumBanner : Picture;
  debates: string[];
  members: string[];
};
