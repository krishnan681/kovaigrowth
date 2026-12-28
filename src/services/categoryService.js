import {
  generateUuid,
  mockDataService,
  simulateDelay
} from './mockDataService';
import {
  buildSupabaseError,
  isMissingRpcError,
  isSupabaseConfigured,
  logSupabaseError,
  supabase
} from './supabaseClient';
import { authService } from './authService';
import { CategoryModel } from '../models/CategoryModel';
import { LISTING_STATUSES } from '../utils/constants';
import { slugify } from '../utils/formatHelper';
import { segregateMarketSectors } from '../utils/tradeSegmentHelper';
import { resolveCategoryIconName } from '../views/components/common/CategoryIcon';

function nestSupabaseCategories(rows = [], countsMap = {}) {
  const parents = rows.filter((r) => !r.parent_id);
  const children = rows.filter((r) => r.parent_id);

  return parents.map((p) => {
    const subs = children
      .filter((c) => c.parent_id === p.id)
      .map((s) => ({
        id: s.id,
        name: s.name,
        slug: s.slug,
        parentId: s.parent_id
      }));
    const countInfo = countsMap[p.id];
    const businessCount =
      typeof countInfo === 'object' && countInfo !== null
        ? Number(countInfo.business_count || 0)
        : Number(countInfo || 0);
    return new CategoryModel({
      id: p.id,
      name: p.name,
      slug: p.slug,
      parentId: null,
      iconName: resolveCategoryIconName(p.name, p.icon_name),
      description: p.description || '',
      subcategories: subs,
      businessCount,
      b2bCount: typeof countInfo === 'object' && countInfo?.b2b_count !== undefined ? Number(countInfo.b2b_count || 0) : undefined,
      pureB2BCount: typeof countInfo === 'object' && countInfo?.pure_b2b_count !== undefined ? Number(countInfo.pure_b2b_count || 0) : undefined,
      b2cCount: typeof countInfo === 'object' && countInfo?.b2c_count !== undefined ? Number(countInfo.b2c_count || 0) : undefined,
      pureB2CCount: typeof countInfo === 'object' && countInfo?.pure_b2c_count !== undefined ? Number(countInfo.pure_b2c_count || 0) : undefined
    });
  });
}

function normalizeSectorItems(items = []) {
  return (Array.isArray(items) ? items : [])
    .filter((item) => item && item.name && Number(item.count || 0) > 0)
    .map((item) => ({
      id: item.id || null,
      name: String(item.name).trim(),
      slug: item.slug || slugify(item.name),
      iconName: resolveCategoryIconName(item.name, item.icon_name || item.iconName),
      count: Number(item.count || 0),
      filterType: item.filter_type || item.filterType || (item.id ? 'category' : 'business_type')
    }));
}

export const categoryService = {
  async getAllCategories() {
    if (isSupabaseConfigured() && supabase) {
      const { data: rpcRows, error: rpcErr } = await supabase.rpc('get_public_categories_with_counts');
      if (!rpcErr && Array.isArray(rpcRows)) {
        const countsMap = {};
        rpcRows.forEach((r) => {
          countsMap[r.id] = r;
        });
        return nestSupabaseCategories(rpcRows, countsMap);
      }
      if (rpcErr && !isMissingRpcError(rpcErr)) {
        logSupabaseError('rpc:get_public_categories_with_counts', rpcErr, { op: 'getAllCategories' });
      }

      const [{ data: rows, error }, { data: ccRows, error: ccError }] = await Promise.all([
        supabase.from('categories').select('*').order('name', { ascending: true }),
        supabase.from('company_categories').select('category_id').limit(50000)
      ]);
      if (error) {
        throw buildSupabaseError('table:categories', error, { op: 'getAllCategories' });
      }
      if (ccError) {
        logSupabaseError('table:company_categories', ccError, { op: 'getCategoryCounts' });
      }

      const countsMap = {};
      (ccRows || []).forEach((r) => {
        countsMap[r.category_id] = (countsMap[r.category_id] || 0) + 1;
      });
      return nestSupabaseCategories(rows || [], countsMap);
    }

    await simulateDelay(80);
    const store = mockDataService.getStore();
    return store.categories.map((cat) => mockDataService.hydrateCategory(cat));
  },

  async getCategoryBySlug(slug) {
    if (isSupabaseConfigured() && supabase) {
      const all = await this.getAllCategories();
      const parent = all.find((c) => c.slug === slug);
      if (parent) return parent;
      for (const cat of all) {
        const sub = (cat.subcategories || []).find((s) => s.slug === slug);
        if (sub) {
          return { ...sub, parentCategory: cat };
        }
      }
      return null;
    }

    await simulateDelay(80);
    const store = mockDataService.getStore();
    const parent = store.categories.find((c) => c.slug === slug);
    if (parent) return mockDataService.hydrateCategory(parent);

    for (const cat of store.categories) {
      const sub = (cat.subcategories || []).find((s) => s.slug === slug);
      if (sub) {
        return {
          ...sub,
          parentCategory: mockDataService.hydrateCategory(cat)
        };
      }
    }
    return null;
  },

  async ensureCategoryHierarchy(categoryName, subcategoryName = '', options = {}) {
    const rawCat = String(categoryName || '').trim();
    const rawSub = String(subcategoryName || '').trim();
    const shouldReloadCategories = options?.reloadCategories !== false;
    if (!rawCat) {
      throw new Error('Please enter a Category name.');
    }

    let parentName = rawCat;
    let subName = rawSub;
    if (!subName && rawCat.includes('>')) {
      const idx = rawCat.indexOf('>');
      parentName = rawCat.slice(0, idx).trim();
      subName = rawCat.slice(idx + 1).trim();
    }

    if (isSupabaseConfigured() && supabase) {
      const { data, error } = await supabase.rpc('ensure_category_hierarchy', {
        p_category_name: parentName,
        p_subcategory_name: subName || null
      });
      if (error) {
        throw buildSupabaseError('rpc:ensure_category_hierarchy', error, {
          op: 'ensureCategoryHierarchy',
          parentName,
          subName
        });
      }
      const categories = shouldReloadCategories ? await this.getAllCategories() : [];
      return {
        categoryId: data?.category_id || null,
        subcategoryId: data?.subcategory_id || null,
        categories
      };
    }

    await simulateDelay(30);
    const store = mockDataService.getStore();
    let parent = store.categories.find(
      (c) => String(c.name || '').trim().toLowerCase() === parentName.toLowerCase()
    );
    if (!parent) {
      parent = {
        id: generateUuid('cat'),
        name: parentName,
        slug: slugify(parentName),
        parentId: null,
        iconName: 'Building2',
        description: '',
        subcategories: []
      };
      store.categories.push(parent);
    }

    let subId = null;
    if (subName) {
      let existingSub = (parent.subcategories || []).find(
        (s) => String(s.name || '').trim().toLowerCase() === subName.toLowerCase()
      );
      if (!existingSub) {
        existingSub = {
          id: generateUuid('subcat'),
          name: subName,
          slug: slugify(`${parentName}-${subName}`),
          parentId: parent.id
        };
        parent.subcategories = [...(parent.subcategories || []), existingSub];
      }
      subId = existingSub.id;
    }

    mockDataService.notify();
    const categories = shouldReloadCategories ? await this.getAllCategories() : [];
    return {
      categoryId: parent.id,
      subcategoryId: subId,
      categories
    };
  },

  async saveCategory(categoryPayload) {
    if (isSupabaseConfigured() && supabase) {
      const slug = categoryPayload.slug || slugify(categoryPayload.name);
      if (categoryPayload.id) {
        const { error } = await supabase
          .from('categories')
          .update({
            name: categoryPayload.name,
            slug,
            icon_name: categoryPayload.iconName || 'Factory',
            description: categoryPayload.description || ''
          })
          .eq('id', categoryPayload.id);
        if (error) throw buildSupabaseError('table:categories', error, { op: 'updateCategory' });
      } else {
        const { error } = await supabase.from('categories').insert({
          name: categoryPayload.name,
          slug,
          parent_id: categoryPayload.parentId || null,
          icon_name: categoryPayload.iconName || 'Factory',
          description: categoryPayload.description || ''
        });
        if (error) throw buildSupabaseError('table:categories', error, { op: 'insertCategory' });
      }
      return this.getAllCategories();
    }

    await simulateDelay(120);
    const store = mockDataService.getStore();
    const slug = categoryPayload.slug || slugify(categoryPayload.name);

    if (categoryPayload.parentId) {
      const parent = store.categories.find(
        (c) => c.id === categoryPayload.parentId
      );
      if (!parent) throw new Error('Parent category not found');

      if (categoryPayload.id) {
        const existingSub = parent.subcategories.find(
          (s) => s.id === categoryPayload.id
        );
        if (existingSub) {
          existingSub.name = categoryPayload.name;
          existingSub.slug = slug;
        }
      } else {
        parent.subcategories.push({
          id: generateUuid('subcat'),
          name: categoryPayload.name,
          slug,
          parentId: parent.id
        });
      }
    } else if (categoryPayload.id) {
      const existing = store.categories.find((c) => c.id === categoryPayload.id);
      if (existing) {
        existing.name = categoryPayload.name;
        existing.slug = slug;
        existing.iconName = categoryPayload.iconName || existing.iconName;
        existing.description = categoryPayload.description || existing.description;
      }
    } else {
      store.categories.push({
        id: generateUuid('cat'),
        name: categoryPayload.name,
        slug,
        parentId: null,
        iconName: categoryPayload.iconName || 'Factory',
        description: categoryPayload.description || '',
        subcategories: []
      });
    }

    mockDataService.notify();
    return this.getAllCategories();
  },

  async getCommonMarketSectors(limit = 6) {
    const safeLimit = Math.max(1, Math.min(12, Number(limit) || 6));

    if (isSupabaseConfigured() && supabase) {
      const { data: rpcData, error: rpcErr } = await supabase.rpc('get_common_market_sectors', {
        p_limit: safeLimit
      });
      if (!rpcErr && rpcData && typeof rpcData === 'object') {
        return {
          b2b: normalizeSectorItems(rpcData.b2b),
          b2c: normalizeSectorItems(rpcData.b2c)
        };
      }
      if (rpcErr && !isMissingRpcError(rpcErr)) {
        logSupabaseError('rpc:get_common_market_sectors', rpcErr, { op: 'getCommonMarketSectors' });
      }

      const allCats = (await this.getAllCategories()).filter((c) => !c.parentId && Number(c.businessCount || 0) > 0);
      const hasBreakdown = allCats.some((c) => typeof c.b2bCount === 'number' || typeof c.b2cCount === 'number');
      if (hasBreakdown) {
        const res = segregateMarketSectors({ categories: allCats, limit: safeLimit });
        return {
          b2b: normalizeSectorItems(res.b2b),
          b2c: normalizeSectorItems(res.b2c)
        };
      }

      let sampledCompanies = [];
      const { data: feedRows, error: feedErr } = await supabase.rpc('get_public_companies_feed', {
        p_featured_only: false,
        p_limit: 100,
        p_ids: null
      });
      if (!feedErr && Array.isArray(feedRows)) {
        sampledCompanies = feedRows.map((r) => ({
          id: r.id,
          name: r.name,
          businessType: r.business_type,
          shortProfile: r.short_profile,
          description: r.description,
          categories: Array.isArray(r.categories) ? r.categories : [],
          status: r.status || LISTING_STATUSES.APPROVED
        }));
      }

      const fallbackRes = segregateMarketSectors({
        categories: allCats,
        companies: sampledCompanies,
        limit: safeLimit
      });
      return {
        b2b: normalizeSectorItems(fallbackRes.b2b),
        b2c: normalizeSectorItems(fallbackRes.b2c)
      };
    }

    await simulateDelay(40);
    const store = mockDataService.getStore();
    const cats = store.categories.map((cat) => mockDataService.hydrateCategory(cat));
    const approvedCompanies = mockDataService
      .hydrateAllCompanies()
      .filter((c) => c.status === LISTING_STATUSES.APPROVED);
    const res = segregateMarketSectors({
      categories: cats,
      companies: approvedCompanies,
      limit: safeLimit
    });
    return {
      b2b: normalizeSectorItems(res.b2b),
      b2c: normalizeSectorItems(res.b2c)
    };
  },

  async deleteCategory(categoryId, parentId = null) {
    if (isSupabaseConfigured() && supabase) {
      const { error } = await supabase.from('categories').delete().eq('id', categoryId);
      if (error) throw buildSupabaseError('table:categories', error, { op: 'deleteCategory' });
      return this.getAllCategories();
    }

    await simulateDelay(100);
    const store = mockDataService.getStore();
    if (parentId) {
      const parent = store.categories.find((c) => c.id === parentId);
      if (parent) {
        parent.subcategories = parent.subcategories.filter(
          (s) => s.id !== categoryId
        );
      }
    } else {
      store.categories = store.categories.filter((c) => c.id !== categoryId);
    }
    mockDataService.notify();
    return this.getAllCategories();
  }
};
