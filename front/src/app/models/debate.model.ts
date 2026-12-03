import { Comment } from "./comment.model";
import { Picture } from "./picture.model";
import { User } from "./user.model";

export type Debate = 
{
    publication_id: string,
    topic: string,
    description: string,
    summary: string | undefined,
    summary_timer: Date | undefined,
    share_count: number,
    closed_at: Date | undefined,
    forum_id: string,   //Forum['forum_id'] TODO
    comments: Comment['publication_id'][],
    pictures: Picture[], //Picture['picture_id'][], TODO
    created_at: Date,
    updated_at: Date,
    deleted_at: Date | undefined,
    created_by: User['debater_id'],
};