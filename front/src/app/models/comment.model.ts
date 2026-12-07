import { User } from './user.model';

export type Comment = 
{
    publicationId: string,
    debateId: string,
    text: string,
    relevanceScore: number,
    parentId: string,
    authorId: string,
    createdAt: Date,
    updatedAt: Date,
    deletedAt: Date |undefined,
    createdBy: User['debaterId'],
};