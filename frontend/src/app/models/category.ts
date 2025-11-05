export interface ICategory {
    id?: number | string;
    name: string;
    slug?: string;
    description?: string | null;
    imageUrl?: string | null;
    parentId?: number | string | null;
    children?: ICategory[];
    isActive?: boolean;
    createdAt?: string | Date | null;
    updatedAt?: string | Date | null;
    metadata?: Record<string, any> | null;
}

export class Category implements ICategory {
    id?: number | string;
    name: string;
    slug?: string;
    description?: string | null;
    imageUrl?: string | null;
    parentId?: number | string | null;
    children: Category[];
    isActive: boolean;
    createdAt?: string | Date | null;
    updatedAt?: string | Date | null;
    metadata?: Record<string, any> | null;

    constructor(init?: Partial<ICategory>) {
        this.id = init?.id;
        this.name = init?.name ?? '';
        this.slug = init?.slug ?? Category.slugify(this.name);
        this.description = init?.description ?? null;
        this.imageUrl = init?.imageUrl ?? null;
        this.parentId = init?.parentId ?? null;
        this.children = (init?.children ?? []).map((c) =>
            c instanceof Category ? c : new Category(c)
        );
        this.isActive = init?.isActive ?? true;
        this.createdAt = init?.createdAt ?? null;
        this.updatedAt = init?.updatedAt ?? null;
        this.metadata = init?.metadata ?? null;
    }

    static fromJson(json: Partial<ICategory> | null | undefined): Category | null {
        if (!json) return null;
        return new Category({
            ...json,
            children: (json.children ?? []).map((c) => Category.fromJson(c) as ICategory),
        });
    }

    toJson(): ICategory {
        return {
            id: this.id,
            name: this.name,
            slug: this.slug,
            description: this.description,
            imageUrl: this.imageUrl,
            parentId: this.parentId,
            children: this.children.map((c) => c.toJson()),
            isActive: this.isActive,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            metadata: this.metadata,
        };
    }

    clone(): Category {
        return Category.fromJson(this.toJson()) as Category;
    }

    validate(): { valid: boolean; errors: Record<string, string> } {
        const errors: Record<string, string> = {};
        if (!this.name || !this.name.trim()) errors.name = 'Name is required';
        if (this.slug && !/^[a-z0-9\-]+$/.test(this.slug))
            errors.slug = 'Slug must be lowercase alphanumeric and dashes only';
        return { valid: Object.keys(errors).length === 0, errors };
    }

    static slugify(value: string): string {
        return (value || '')
            .toString()
            .normalize('NFKD')
            .replace(/[^\w\s-]/g, '')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, '-');
    }

    static buildTree(flat: Array<ICategory | Category>): Category[] {
        const map = new Map<string | number, Category>();
        const roots: Category[] = [];

        // create map
        for (const item of flat) {
            const cat = item instanceof Category ? item : new Category(item);
            map.set(cat.id ?? Symbol(), cat);
        }

        // link children
        for (const cat of Array.from(map.values())) {
            if (cat.parentId == null) {
                roots.push(cat);
            } else {
                const parent = map.get(cat.parentId as string | number);
                if (parent) {
                    parent.children.push(cat);
                } else {
                    roots.push(cat); // orphan fallback
                }
            }
        }

        return roots;
    }
}