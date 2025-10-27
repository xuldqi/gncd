// 分类接口
export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  sortOrder: number;
  conceptCount: number;
}

// 概念词条接口
export interface Concept {
  id: string;
  title: string;
  categoryId: string;
  summary: string;
  definition: string;
  content: string;
  tags: string[];
  relatedConcepts: string[];
  difficulty: '简单' | '中等' | '困难';
  viewCount: number;
  likeCount: number;
}

// 用户接口（简化版）
export interface User {
  id: string;
  username: string;
  email?: string;
  avatar?: string;
  createdAt: string;
}

// 收藏接口
export interface Favorite {
  id: string;
  userId: string;
  conceptId: string;
  createdAt: string;
}

// 浏览历史接口
export interface ViewHistory {
  id: string;
  userId: string;
  conceptId: string;
  viewedAt: string;
}

// 搜索结果接口
export interface SearchResult {
  concepts: Concept[];
  total: number;
  query: string;
}

// 搜索过滤器接口
export interface SearchFilters {
  categoryId?: string;
  difficulty?: string;
  tags?: string[];
  sortBy?: 'relevance' | 'viewCount' | 'likeCount' | 'title';
  sortOrder?: 'asc' | 'desc';
}

// API响应接口
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

// 分页接口
export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

// 分页结果接口
export interface PaginatedResult<T> {
  items: T[];
  pagination: Pagination;
}

// 统计信息接口
export interface Statistics {
  totalConcepts: number;
  totalCategories: number;
  totalViews: number;
  popularConcepts: Concept[];
  recentConcepts: Concept[];
}

// 本地存储数据接口
export interface LocalStorageData {
  user?: User;
  favorites: string[]; // 概念ID数组
  viewHistory: {
    conceptId: string;
    viewedAt: string;
  }[];
  searchHistory: string[];
  preferences: {
    theme: 'light' | 'dark';
    fontSize: 'small' | 'medium' | 'large';
  };
}

// 路由参数接口
export interface RouteParams {
  id?: string;
  categoryId?: string;
  query?: string;
}

// 组件Props接口
export interface ConceptCardProps {
  concept: Concept;
  category?: Category;
  showCategory?: boolean;
  onClick?: (concept: Concept) => void;
}

export interface CategoryCardProps {
  category: Category;
  onClick?: (category: Category) => void;
}

export interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  defaultValue?: string;
}

export interface PaginationProps {
  current: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}

// 表单接口
export interface LoginForm {
  username: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// 错误接口
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// 应用状态接口
export interface AppState {
  user: User | null;
  isLoading: boolean;
  error: AppError | null;
  favorites: string[];
  viewHistory: ViewHistory[];
  searchHistory: string[];
}

// 主题接口
export interface Theme {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    accent: string;
  };
}

// 所有接口已通过 export interface 自动导出
