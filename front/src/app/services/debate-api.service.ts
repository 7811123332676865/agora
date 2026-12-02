import { Service } from '@angular/core';
import { Debate } from '../models/debate.model';

@Service()
export class DebateApiService {
    
    async getAll(): Promise<Debate[]>
    {
        return [
            {
                publication_id: "1",
                topic: "Le barbecue chez les pingouins",
                description: "C'est pas parce qu'il fait froid qu'on peut pas se griller une chipo. \nBon. P'tite bière ?",
                summary: undefined,
                summary_timer: undefined,
                share_count: 2,
                closed_at: undefined,
                forum_id: "126425",
                comments: [],
                pictures: [{picture_id: "1", alt:"pingouins-autour-barbecue", source: "pingouins.png"}],
                created_at: new Date(),
                updated_at: new Date(),
                deleted_at: undefined,
                created_by: {
                    debater_id: "42",
                    username: "Penpen",
                    email: "fgfdkjngdfk@cdfsdf.com",
                    registered_at: new Date("2026-10-10"),
                    email_verified_at: new Date("2026-10-10"),
                    last_login_at: new Date("2026-11-02"),
                    password_hash: "yjdfvyudhfuighiud",
                    updated_at: new Date("2026-10-15"),
                    deleted_at: undefined
                },
            }
          ];

    }
}
