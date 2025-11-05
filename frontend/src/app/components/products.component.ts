import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subject, firstValueFrom } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { ProductService } from '../services/product.service';
import { CategoryService } from '../services/category.service';

interface Product {
  _id?: string;
  name: string;
  description?: string;
  price: number;
  category: any; // Category reference
  stock: number;
  imageUrl?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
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
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  categories: any[] = [];
  loading = false;
  error: string | null = null;

  // pagination
  page = 1;
  limit = 12;
  totalItems = 0;
  totalPages = 0;

  // filters
  filterForm: FormGroup;
  selectedImage: File | null = null;

  // create / edit
  editMode = false;
  activeProduct: Product | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      search: [''],
      category: [''],
      minPrice: [''],
      maxPrice: [''],
      sortBy: ['createdAt']
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    
    this.filterForm.valueChanges
      .pipe(
        debounceTime(300),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.page = 1;
        this.loadProducts();
      });

    this.loadProducts();
  }

  async loadCategories(): Promise<void> {
    try {
      const res = await firstValueFrom(this.categoryService.getCategories({ limit: 100 }));
      this.categories = res.data || [];
    } catch (err: any) {
      this.error = 'Failed to load categories';
    }
  }

  async loadProducts(): Promise<void> {
    this.loading = true;
    this.error = null;

    const filters = this.filterForm.value;

    try {
      const res = await firstValueFrom(
        this.productService.getProducts({
          page: this.page,
          limit: this.limit,
          ...filters
        })
      ) as PagedResponse<Product>;

      this.products = res.data || [];
      if (res.pagination) {
        this.page = res.pagination.currentPage;
        this.totalPages = res.pagination.totalPages;
        this.totalItems = res.pagination.totalItems;
      }
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to load products';
    } finally {
      this.loading = false;
    }
  }

  onPageChange(nextPage: number): void {
    if (nextPage < 1 || nextPage > this.totalPages) return;
    this.page = nextPage;
    this.loadProducts();
  }

  onEdit(product: Product): void {
    this.editMode = true;
    this.activeProduct = { ...product };
  }

  onCreate(): void {
    this.editMode = true;
    this.activeProduct = {
      name: '',
      price: 0,
      stock: 0,
      category: '',
      description: ''
    };
  }

  onFileSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.selectedImage = file || null;
  }

  async saveProduct(product: Product): Promise<void> {
    this.loading = true;
    this.error = null;

    try {
      const formData = new FormData();
      Object.keys(product).forEach(key => {
        formData.append(key, product[key as keyof Product]);
      });

      if (this.selectedImage) {
        formData.append('image', this.selectedImage);
      }

      if (product._id) {
        await firstValueFrom(this.productService.updateProduct(product._id, formData));
      } else {
        await firstValueFrom(this.productService.createProduct(formData));
      }

      this.cancelEdit();
      await this.loadProducts();
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to save product';
    } finally {
      this.loading = false;
    }
  }

  async deleteProduct(id?: string): Promise<void> {
    if (!id || !confirm('Delete this product? This cannot be undone.')) return;

    this.loading = true;
    this.error = null;

    try {
      await firstValueFrom(this.productService.deleteProduct(id));
      if (this.products.length === 1 && this.page > 1) {
        this.page--;
      }
      await this.loadProducts();
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to delete product';
    } finally {
      this.loading = false;
    }
  }

  async toggleStatus(product: Product): Promise<void> {
    if (!product._id) return;

    this.loading = true;
    this.error = null;

    try {
      await firstValueFrom(this.productService.toggleProductStatus(product._id));
      await this.loadProducts();
    } catch (err: any) {
      this.error = err?.error?.message || 'Failed to update status';
    } finally {
      this.loading = false;
    }
  }

  cancelEdit(): void {
    this.editMode = false;
    this.activeProduct = null;
    this.selectedImage = null;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}