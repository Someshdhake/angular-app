import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, UserResponse, UserListResponse, UserLoginData, UserRegistrationData, UserUpdateData, PasswordChangeData } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiUrl}/users`;
  private authUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  // Authentication methods
  login(data: UserLoginData): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.authUrl}/login`, data);
  }

  register(data: UserRegistrationData): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.authUrl}/register`, data);
  }

  forgotPassword(email: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.authUrl}/forgot-password`,
      { email }
    );
  }

  resetPassword(token: string, password: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.authUrl}/reset-password/${token}`,
      { password }
    );
  }

  // User management methods
  getUsers(params: { 
    page?: number; 
    limit?: number; 
    search?: string; 
    sortBy?: string; 
    isActive?: boolean 
  } = {}): Observable<UserListResponse> {
    let httpParams = new HttpParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        httpParams = httpParams.append(key, value.toString());
      }
    });

    return this.http.get<UserListResponse>(this.apiUrl, { params: httpParams });
  }

  getUserById(id: string): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.apiUrl}/${id}`);
  }

  getCurrentUser(): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.apiUrl}/profile`);
  }

  updateProfile(data: UserUpdateData): Observable<UserResponse> {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (key === 'profileImage' && value instanceof File) {
          formData.append(key, value, value.name);
        } else {
          formData.append(key, value.toString());
        }
      }
    });

    return this.http.put<UserResponse>(`${this.apiUrl}/profile`, formData);
  }

  changePassword(data: PasswordChangeData): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/change-password`,
      data
    );
  }

  deleteUser(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`);
  }

  toggleUserStatus(id: string): Observable<UserResponse> {
    return this.http.patch<UserResponse>(`${this.apiUrl}/${id}/toggle`, {});
  }

  getUserStats(): Observable<{
    total: number;
    active: number;
    inactive: number;
    admins: number;
  }> {
    return this.http.get<{
      total: number;
      active: number;
      inactive: number;
      admins: number;
    }>(`${this.apiUrl}/stats`);
  }
}