import { Comment } from "./comment.model";
import { Picture } from "./picture.model";
import { User } from "./user.model";

export type Debate = 
{
    publicationId: string,
    topic: string,
    description: string,
    summary: string | undefined,
    summaryTimer: Date | undefined,
    shareCount: number,
    closedAt: Date | undefined,
    forumId: string,   //Forum['forumId'] TODO
    comments: Comment['publicationId'][],
    pictures: Picture[], //Picture['pictureId'][], TODO
    createdAt: Date,
    updatedAt: Date,
    deletedAt: Date | undefined,
    createdBy: User['debaterId'],
};