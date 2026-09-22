import { inject, Injectable } from '@angular/core';
import { Client } from '@langchain/langgraph-sdk';
import { jwtDecode } from 'jwt-decode';
import { firstValueFrom, of } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LangGraphTokenService {
  private _authService = inject(AuthService);
  private _client!: Client;
  async getClient(): Promise<Client> {
    let token = this._authService.getAccessToken();

    if (token === undefined || !this.isTokenValid(token)) {
      token = await this.refreshToken();
    }
    if (!this._client) {
      this._client = new Client({
        apiUrl: environment.langchainUrl,
        defaultHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }

    return this._client;
  }

  async refreshToken(): Promise<string> {
    const refreshToken = await firstValueFrom(this._authService.refreshToken());
    if (refreshToken && refreshToken.access) {
      return refreshToken.access;
    }
    return '';
  }
  private isTokenValid(token: string): boolean {
    try {
      const decoded = jwtDecode(token);
      const now = Date.now() / 1000;
      if (decoded.exp && decoded.exp > now) {
        return true;
      } else {
        return false;
      }
    } catch (err) {
      return false;
    }
  }
}
