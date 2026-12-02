import { User } from "./user.model";

export type Comment = 
{
    publication_id: string,
    text: string,
    relevance_score: number,
    parent_id: string,
    author_id: string,
    created_at: Date,
    updated_at: Date,
    deleted_at: Date |undefined,
    created_by: User,
};