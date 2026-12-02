export type User = 
{
    debater_id: string,
    email: string,
    username: string,
    registered_at: Date,
    email_verified_at: Date,
    password_hash: string,
    last_login_at: Date,
    updated_at: Date,
    deleted_at: Date | undefined,
};