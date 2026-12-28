import { categoryService } from '../services/categoryService';

export const CategoryController = {
  async loadCategories() {
    return categoryService.getAllCategories();
  },

  async loadCommonMarketSectors(limit = 6) {
    return categoryService.getCommonMarketSectors(limit);
  },

  async loadCategoryBySlug(slug) {
    return categoryService.getCategoryBySlug(slug);
  },

  async ensureCategoryHierarchy(categoryName, subcategoryName = '', options = {}) {
    return categoryService.ensureCategoryHierarchy(categoryName, subcategoryName, options);
  },

  async saveCategory(payload) {
    return categoryService.saveCategory(payload);
  },

  async deleteCategory(categoryId, parentId = null) {
    return categoryService.deleteCategory(categoryId, parentId);
  }
};
