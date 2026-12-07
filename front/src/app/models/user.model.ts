import { Picture } from "./picture.model";

export type User = 
{
    debaterId: string,
    email: string,
    username: string,
    registeredAt: Date,
    emailVerifiedAt: Date,
    lastLoginAt: Date,
    updatedAt: Date,
    deletedAt: Date | undefined,
    profilePicture: Picture | undefined
};
