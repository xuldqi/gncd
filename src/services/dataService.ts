import { Category, Concept, SearchResult, SearchFilters, Statistics } from '../types';

// 本地存储键名
const STORAGE_KEYS = {
  USER: 'gainian_user',
  FAVORITES: 'gainian_favorites',
  VIEW_HISTORY: 'gainian_view_history',
  SEARCH_HISTORY: 'gainian_search_history',
  PREFERENCES: 'gainian_preferences'
};

// 数据服务类
class DataService {
  private categories: Category[] = [];
  private concepts: Concept[] = [];
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }
    if (!this.initPromise) {
      this.initPromise = this.loadData();
    }
    await this.initPromise;
  }

  private async loadData(): Promise<void> {
    try {
      const [categoriesResponse, conceptsResponse] = await Promise.all([
        fetch('/data/categories.json', { cache: 'no-cache' }),
        fetch('/data/concepts.json', { cache: 'no-cache' })
      ]);

      if (!categoriesResponse.ok || !conceptsResponse.ok) {
        throw new Error('Failed to load data files');
      }

      const [categories, concepts] = await Promise.all([
        categoriesResponse.json(),
        conceptsResponse.json()
      ]);

      this.categories = categories as Category[];
      this.concepts = concepts as Concept[];
      this.initialized = true;
    } catch (error) {
      console.error('加载数据失败:', error);
      this.initPromise = null;
      throw error;
    }
  }

  private ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error('DataService 尚未初始化，请先调用 init()');
    }
  }

  // 获取所有分类
  getCategories(): Category[] {
    this.ensureInitialized();
    return this.categories.sort((a, b) => a.sortOrder - b.sortOrder);
  }

  // 根据ID获取分类
  getCategoryById(id: string): Category | undefined {
    this.ensureInitialized();
    return this.categories.find(cat => cat.id === id);
  }

  // 获取所有概念
  getConcepts(): Concept[] {
    this.ensureInitialized();
    return this.concepts;
  }

  // 根据ID获取概念
  getConceptById(id: string): Concept | undefined {
    this.ensureInitialized();
    return this.concepts.find(concept => concept.id === id);
  }

  // 根据分类ID获取概念
  getConceptsByCategory(categoryId: string): Concept[] {
    this.ensureInitialized();
    return this.concepts.filter(concept => concept.categoryId === categoryId);
  }

  // 获取随机概念
  getRandomConcepts(count: number = 6): Concept[] {
    this.ensureInitialized();
    const shuffled = [...this.concepts].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  // 获取热门概念
  getPopularConcepts(count: number = 10): Concept[] {
    this.ensureInitialized();
    return [...this.concepts]
      .sort((a, b) => b.viewCount - a.viewCount)
      .slice(0, count);
  }

  // 获取最新概念
  getRecentConcepts(count: number = 10): Concept[] {
    this.ensureInitialized();
    return [...this.concepts]
      .sort((a, b) => Number(b.id) - Number(a.id))
      .slice(0, count);
  }

  // 搜索概念
  searchConcepts(query: string, filters?: SearchFilters): SearchResult {
    this.ensureInitialized();
    let results = [...this.concepts];

    // 文本搜索
    if (query.trim()) {
      const searchTerm = query.toLowerCase().trim();
      results = results.filter(concept => 
        concept.title.toLowerCase().includes(searchTerm) ||
        concept.summary.toLowerCase().includes(searchTerm) ||
        concept.definition.toLowerCase().includes(searchTerm) ||
        concept.content.toLowerCase().includes(searchTerm) ||
        concept.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
    }

    // 应用过滤器
    if (filters) {
      if (filters.categoryId) {
        results = results.filter(concept => concept.categoryId === filters.categoryId);
      }

      if (filters.difficulty) {
        results = results.filter(concept => concept.difficulty === filters.difficulty);
      }

      if (filters.tags && filters.tags.length > 0) {
        results = results.filter(concept => 
          filters.tags!.some(tag => concept.tags.includes(tag))
        );
      }
    }

    // 排序
    if (filters?.sortBy) {
      const { sortBy, sortOrder = 'desc' } = filters;
      
      results.sort((a, b) => {
        let comparison = 0;
        switch (sortBy) {
          case 'viewCount':
            comparison = a.viewCount - b.viewCount;
            break;
          case 'likeCount':
            comparison = a.likeCount - b.likeCount;
            break;
          case 'title':
            comparison = a.title.localeCompare(b.title, 'zh-CN');
            break;
          default:
            comparison = 0;
        }
        return sortOrder === 'asc' ? comparison : -comparison;
      });
    }

    return {
      concepts: results,
      total: results.length,
      query
    };
  }

  // 获取相关概念
  getRelatedConcepts(conceptId: string, count: number = 4): Concept[] {
    this.ensureInitialized();
    const concept = this.getConceptById(conceptId);
    if (!concept) return [];

    // 获取明确相关的概念
    const explicitRelated = concept.relatedConcepts
      .map(id => this.getConceptById(id))
      .filter(Boolean) as Concept[];

    // 如果明确相关的概念不够，添加同分类的其他概念
    if (explicitRelated.length < count) {
      const sameCategoryConcepts = this.getConceptsByCategory(concept.categoryId)
        .filter(c => c.id !== conceptId && !concept.relatedConcepts.includes(c.id))
        .sort(() => 0.5 - Math.random());
      
      explicitRelated.push(...sameCategoryConcepts.slice(0, count - explicitRelated.length));
    }

    return explicitRelated.slice(0, count);
  }

  // 获取统计信息
  getStatistics(): Statistics {
    this.ensureInitialized();
    return {
      totalConcepts: this.concepts.length,
      totalCategories: this.categories.length,
      totalViews: this.concepts.reduce((sum, concept) => sum + concept.viewCount, 0),
      popularConcepts: this.getPopularConcepts(5),
      recentConcepts: this.getRecentConcepts(5)
    };
  }

  // 获取所有标签
  getAllTags(): string[] {
    const tagSet = new Set<string>();
    this.concepts.forEach(concept => {
      concept.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }

  // 增加浏览次数
  incrementViewCount(conceptId: string): void {
    this.ensureInitialized();
    const concept = this.concepts.find(c => c.id === conceptId);
    if (concept) {
      concept.viewCount += 1;
    }
  }

  // 增加点赞次数
  incrementLikeCount(conceptId: string): void {
    this.ensureInitialized();
    const concept = this.concepts.find(c => c.id === conceptId);
    if (concept) {
      concept.likeCount += 1;
    }
  }

  // 本地存储相关方法
  
  // 获取收藏列表
  getFavorites(): string[] {
    const stored = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    return stored ? JSON.parse(stored) : [];
  }

  // 添加收藏
  addFavorite(conceptId: string): void {
    const favorites = this.getFavorites();
    if (!favorites.includes(conceptId)) {
      favorites.push(conceptId);
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    }
  }

  // 移除收藏
  removeFavorite(conceptId: string): void {
    const favorites = this.getFavorites();
    const filtered = favorites.filter(id => id !== conceptId);
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(filtered));
  }

  // 检查是否已收藏
  isFavorite(conceptId: string): boolean {
    return this.getFavorites().includes(conceptId);
  }

  // 获取收藏的概念
  getFavoriteConcepts(): Concept[] {
    const favoriteIds = this.getFavorites();
    return favoriteIds
      .map(id => this.getConceptById(id))
      .filter(Boolean) as Concept[];
  }

  // 获取浏览历史
  getViewHistory(): { conceptId: string; viewedAt: string }[] {
    const stored = localStorage.getItem(STORAGE_KEYS.VIEW_HISTORY);
    return stored ? JSON.parse(stored) : [];
  }

  // 添加浏览历史
  addViewHistory(conceptId: string): void {
    const history = this.getViewHistory();
    const existingIndex = history.findIndex(item => item.conceptId === conceptId);
    
    if (existingIndex >= 0) {
      // 如果已存在，更新时间并移到最前面
      history.splice(existingIndex, 1);
    }
    
    history.unshift({
      conceptId,
      viewedAt: new Date().toISOString()
    });
    
    // 只保留最近50条记录
    const trimmed = history.slice(0, 50);
    localStorage.setItem(STORAGE_KEYS.VIEW_HISTORY, JSON.stringify(trimmed));
  }

  // 获取浏览历史概念
  getViewHistoryConcepts(): Concept[] {
    const history = this.getViewHistory();
    return history
      .map(item => this.getConceptById(item.conceptId))
      .filter(Boolean) as Concept[];
  }

  // 获取搜索历史
  getSearchHistory(): string[] {
    const stored = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
    return stored ? JSON.parse(stored) : [];
  }

  // 添加搜索历史
  addSearchHistory(query: string): void {
    if (!query.trim()) return;
    
    const history = this.getSearchHistory();
    const filtered = history.filter(item => item !== query);
    filtered.unshift(query);
    
    // 只保留最近20条记录
    const trimmed = filtered.slice(0, 20);
    localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(trimmed));
  }

  // 清除搜索历史
  clearSearchHistory(): void {
    localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
  }

  // 获取用户偏好设置
  getPreferences(): { theme: 'light' | 'dark'; fontSize: 'small' | 'medium' | 'large' } {
    const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    return stored ? JSON.parse(stored) : { theme: 'light', fontSize: 'medium' };
  }

  // 保存用户偏好设置
  savePreferences(preferences: { theme: 'light' | 'dark'; fontSize: 'small' | 'medium' | 'large' }): void {
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(preferences));
  }
}

// 导出单例实例
export const dataService = new DataService();
export default dataService;
