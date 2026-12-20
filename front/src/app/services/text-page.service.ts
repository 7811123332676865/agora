import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { TextPage } from '../models/text-page.model';

@Service()
export class TextPageService {
    private readonly http = inject(HttpClient);

    /** Page de texte écrite dans public/content/<file>.json (mentions légales, conditions…). */
    async get(file: string): Promise<TextPage>
    {
        return firstValueFrom(this.http.get<TextPage>(`/content/${file}.json`));
    }
}