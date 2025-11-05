import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subject, firstValueFrom } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { CategoryService } from '../../../services/category.service';

interface Category {
  _id?: string;
  name: string;
  description?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface PagedResponse<T> {
  data: T[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
  };
}

@Component({
  selector: 'app-categories',
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.scss']
})
export class CategoriesComponent implements OnInit, OnDestroy {
  categories: Category[] = [];
  loading = false;
  error: string | null = null;

  // pagination
  page = 1;
  limit = 10;
  totalItems = 0;
  totalPages = 0;

  // search / filter
  searchForm: FormGroup;

  // create / edit
  editMode = false;
  activeCategory: Category | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private categoryService: CategoryService,
    private fb: FormBuilder
  ) {
    this.searchForm = this.fb.group({ q: [''] });
  }

  ngOnInit(): void {
    this.searchForm.get('q')!
      .valueChanges
      .pipe(debounceTime(300), takeUntil(this.destroy$))
      .subscribe(() => {
        this.page = 1;
        this.loadCategories();
      });

    this.loadCategories();
  }

  async loadCategories(): Promise<void> {
    this.loading = true;
    this.error = null;

    const q = this.searchForm.get('q')!.value || '';

    try {
      const res = await firstValueFrom(
        this.categoryService.getCategories({
          page: this.page,
          limit: this.limit,
          search: q
        })
      ) as PagedResponse<Category>;

      this.categories = res?.data || [];
      if (res?.pagination) {
        this.page = res.pagination.currentPage || this.page;
        this.totalPages = res.pagination.totalPages || 0;
        this.totalItems = res.pagination.totalItems || 0;
      } else {
        this.totalPages = Math.ceil((this.totalItems || this.categories.length) / this.limit);
      }
    } catch (err: any) {
      this.error = err?.error?.message || err?.message || 'Failed to load categories';
    } finally {
      this.loading = false;
    }
  }

  onPageChange(nextPage: number): void {
    if (nextPage < 1 || (this.totalPages && nextPage > this.totalPages)) { return; }
    this.page = nextPage;
    this.loadCategories();
  }

  onEdit(category: Category): void {
    this.editMode = true;
    this.activeCategory = { ...category };
  }

  onCreate(): void {
    this.editMode = true;
    this.activeCategory = { name: '', description: '' };
  }

  async saveCategory(category: Category): Promise<void> {
    this.loading = true;
    this.error = null;
    try {
      if (category._id) {
        await firstValueFrom(this.categoryService.updateCategory(category._id, category));
      } else {
        await firstValueFrom(this.categoryService.createCategory(category));
      }
      this.cancelEdit();
      await this.loadCategories();
    } catch (err: any) {
      this.error = err?.error?.message || err?.message || 'Failed to save category';
    } finally {
      this.loading = false;
    }
  }

  async deleteCategory(id?: string): Promise<void> {
    if (!id) { return; }
    if (!confirm('Delete this category? This cannot be undone.')) { return; }

    this.loading = true;
    this.error = null;
    try {
      await firstValueFrom(this.categoryService.deleteCategory(id));
      // adjust page if last item removed
      if (this.categories.length === 1 && this.page > 1) {
        this.page = this.page - 1;
      }
      await this.loadCategories();
    } catch (err: any) {
      this.error = err?.error?.message || err?.message || 'Failed to delete category';
    } finally {
      this.loading = false;
    }
  }

  async toggleStatus(category: Category): Promise<void> {
    if (!category._id) { return; }
    this.loading = true;
    this.error = null;
    try {
      await firstValueFrom(this.categoryService.toggleCategoryStatus(category._id));
      await this.loadCategories();
    } catch (err: any) {
      this.error = err?.error?.message || err?.message || 'Failed to update status';
    } finally {
      this.loading = false;
    }
  }

  cancelEdit(): void {
    this.editMode = false;
    this.activeCategory = null;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}