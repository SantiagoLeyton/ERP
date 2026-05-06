import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

const TOKEN_KEY = 'erp_jwt';
const USER_KEY = 'erp_user';
const ROLES_KEY = 'erp_roles';

export interface AuthResponse {
  token: string;
  username: string;
  roles: string[];
}

export interface MeResponse {
  username: string;
  roles: string[];
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly base = `${environment.apiUrl}/api/auth`;

  readonly username = signal<string | null>(localStorage.getItem(USER_KEY));
  readonly roles = signal<string[]>(this.readRolesFromStorage());

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  private readRolesFromStorage(): string[] {
    const raw = localStorage.getItem(ROLES_KEY);
    if (!raw) {
      return [];
    }
    try {
      const parsed = JSON.parse(raw) as string[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem(TOKEN_KEY);
  }

  isAdmin(): boolean {
    return this.roles().includes('ADMIN');
  }

  login(body: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/login`, body).pipe(
      tap((res) => {
        this.persistSession(res);
      })
    );
  }

  register(body: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.base}/register`, body).pipe(
      tap((res) => {
        this.persistSession(res);
      })
    );
  }

  loadMe(): Observable<MeResponse> {
    return this.http.get<MeResponse>(`${this.base}/me`).pipe(
      tap((me) => {
        localStorage.setItem(USER_KEY, me.username);
        this.username.set(me.username);
        this.setRoles(me.roles);
      })
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ROLES_KEY);
    this.username.set(null);
    this.roles.set([]);
    void this.router.navigateByUrl('/login');
  }

  private persistSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, res.username);
    this.username.set(res.username);
    const r = res.roles?.length ? res.roles : ['USER'];
    this.setRoles(r);
  }

  private setRoles(roleList: string[]): void {
    localStorage.setItem(ROLES_KEY, JSON.stringify(roleList));
    this.roles.set(roleList);
  }
}
