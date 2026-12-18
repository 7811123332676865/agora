import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { PlatformRules } from '../models/platform-rules.model';


@Service()
export class PlatformRulesService {
    private readonly http = inject(HttpClient);

    /** Règlement de la plateforme, écrit dans public/content/reglement.json. */
    async get(): Promise<PlatformRules>
    {
        return firstValueFrom(this.http.get<PlatformRules>('/content/reglement.json'));
    }
}