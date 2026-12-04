import { User } from "./user.model";

export type Comment = 
{
    publicationId: string,
    text: string,
    relevanceScore: number,
    parentId: string,
    createdAt: Date,
    updatedAt: Date,
    deletedAt: Date | undefined,
    createdBy: User['debaterId'],
};