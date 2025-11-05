export interface User {
    _id?: string;
    username: string;
    email: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    isActive: boolean;
    isAdmin: boolean;
    profileImage?: string;
    lastLogin?: Date;
    resetPasswordToken?: string;
    resetPasswordExpire?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface UserResponse {
    success: boolean;
    data: User;
    token?: string;
    message?: string;
}

export interface UserListResponse {
    success: boolean;
    data: User[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        limit: number;
    };
}

export interface UserLoginData {
    email: string;
    password: string;
    rememberMe?: boolean;
}

export interface UserRegistrationData {
    username: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
}

export interface UserUpdateData {
    username?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    profileImage?: File;
}

export interface PasswordChangeData {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

@Injectable()
export class UserService {
    login(data: UserLoginData): Observable<UserResponse> {
        return this.http.post<UserResponse>('/api/auth/login', data);
    }

    getUsers(): Observable<UserListResponse> {
        return this.http.get<UserListResponse>('/api/users');
    }
}

export class LoginComponent {
    loginForm = this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', Validators.required],
        rememberMe: [false]
    });
}