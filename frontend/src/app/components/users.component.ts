import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, firstValueFrom } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { UserService } from '../services/user.service';

interface User {
  _id?: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  isAdmin?: boolean;
  profileImage?: string;
  lastLogin?: Date;
  createdAt?: Date;
}

interface PagedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
  };
}

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent implements OnInit, OnDestroy {
  users: User[] = [];
  loading = false;
  error: string | null = null;

  // pagination
  page = 1;
  limit = 10;
  totalItems = 0;
  totalPages = 0;

  // filters
  filterForm: FormGroup;
  selectedImage: File | null = null;

  // create / edit
  editMode = false;
  activeUser: User | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private userService: UserService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      search: [''],
      isActive: [''],
      sortBy: ['createdAt']
    });
  }

  ngOnInit(): void {
    this.filterForm.valueChanges
      .pipe(
        debounceTime(300),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.page = 1;
        this.loadUsers();
      });

    this.loadUsers();
  }

  async loadUsers(): Promise<void> {
    this.loading = true;
    this.error = null;

    const filters = this.filterForm.value;

    try {
      const res = await firstValueFrom(
        this.userService.getUsers({
          page: this.page,
          limit: this.limit,
          ...filters
        })
      ) as PagedResponse<User>;

      this.users = res.data || [];
      if (res.pagination) {
        this.page = res.pagination.currentPage;
        this.totalPages = res.pagination.totalPages;
        this.totalItems = res.pagination.totalItems;
      }
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to load users';
    } finally {
      this.loading = false;
    }
  }

  onPageChange(nextPage: number): void {
    if (nextPage < 1 || nextPage > this.totalPages) return;
    this.page = nextPage;
    this.loadUsers();
  }

  onEdit(user: User): void {
    this.editMode = true;
    this.activeUser = { ...user };
  }

  onCreate(): void {
    this.editMode = true;
    this.activeUser = {
      username: '',
      email: '',
      firstName: '',
      lastName: ''
    };
  }

  onFileSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.selectedImage = file || null;
  }

  async saveUser(user: User): Promise<void> {
    this.loading = true;
    this.error = null;

    try {
      const formData = new FormData();
      Object.keys(user).forEach(key => {
        formData.append(key, user[key as keyof User]);
      });

      if (this.selectedImage) {
        formData.append('profileImage', this.selectedImage);
      }

      if (user._id) {
        await firstValueFrom(this.userService.updateUser(user._id, formData));
      } else {
        await firstValueFrom(this.userService.createUser(formData));
      }

      this.cancelEdit();
      await this.loadUsers();
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to save user';
    } finally {
      this.loading = false;
    }
  }

  async deleteUser(id?: string): Promise<void> {
    if (!id || !confirm('Delete this user? This cannot be undone.')) return;

    this.loading = true;
    this.error = null;

    try {
      await firstValueFrom(this.userService.deleteUser(id));
      if (this.users.length === 1 && this.page > 1) {
        this.page--;
      }
      await this.loadUsers();
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to delete user';
    } finally {
      this.loading = false;
    }
  }

  async toggleStatus(user: User): Promise<void> {
    if (!user._id) return;

    this.loading = true;
    this.error = null;

    try {
      await firstValueFrom(this.userService.toggleUserStatus(user._id));
      await this.loadUsers();
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to update status';
    } finally {
      this.loading = false;
    }
  }

  cancelEdit(): void {
    this.editMode = false;
    this.activeUser = null;
    this.selectedImage = null;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}