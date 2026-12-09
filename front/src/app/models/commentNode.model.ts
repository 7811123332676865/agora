import { Comment } from "./comment.model";

export type CommentNode = 
{
    comment: Comment,
    children: CommentNode[],
    depth: number | undefined,
};