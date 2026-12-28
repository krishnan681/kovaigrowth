import { slugify } from '../utils/formatHelper';

export class CategoryModel {
  constructor(data = {}) {
    this.id = data.id || `cat-${Date.now()}`;
    this.name = data.name || '';
    this.slug = data.slug || slugify(data.name || 'category');
    this.parentId = data.parentId || null;
    this.iconName = data.iconName || 'Building2';
    this.description = data.description || '';
    this.subcategories = Array.isArray(data.subcategories) ? data.subcategories : [];
    this.businessCount = typeof data.businessCount === 'number' ? data.businessCount : 0;
    this.b2bCount = typeof data.b2bCount === 'number' ? data.b2bCount : undefined;
    this.pureB2BCount = typeof data.pureB2BCount === 'number' ? data.pureB2BCount : undefined;
    this.b2cCount = typeof data.b2cCount === 'number' ? data.b2cCount : undefined;
    this.pureB2CCount = typeof data.pureB2CCount === 'number' ? data.pureB2CCount : undefined;
  }

  get isParent() {
    return !this.parentId;
  }
}
