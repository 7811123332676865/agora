import { Picture } from "./picture.model";
import { User } from "./user.model";

export type Debate = 
{
    publicationId: string,
    forumId: string,
    topic: string,
    description: string,
    summary: string | undefined,
    summaryTimer: Date | undefined,
    shareCount: number,
    closedAt: Date | undefined,
    commentsId: string[],
    pictures: Picture[],
    createdAt: Date,
    updatedAt: Date,
    deletedAt: Date | undefined,
    createdBy: User['debaterId'],
};