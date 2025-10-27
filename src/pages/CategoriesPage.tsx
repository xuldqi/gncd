import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Grid, List, Search } from 'lucide-react';
import Header from '../components/Header';
import CategoryCard from '../components/CategoryCard';
import { Category } from '../types';
import { dataService } from '../services/dataService';
import { useSEO } from '../hooks/useSEO';

type ViewMode = 'grid' | 'list';

const CategoriesPage: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  useSEO({
    title: '分类目录',
    description: '浏览概念词典的全部分类，快速找到心理学、经济学、物理学等领域的核心定律与原理。',
    keywords: ['分类', '概念词典', '知识导航'],
  });

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    filterCategories();
  }, [categories, searchQuery]);

  const loadCategories = async () => {
    try {
      setIsLoading(true);
      
      // 模拟加载延迟
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const categoriesData = dataService.getCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error('加载分类数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterCategories = () => {
    if (!searchQuery.trim()) {
      setFilteredCategories(categories);
      return;
    }

    const filtered = categories.filter(category =>
      category.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredCategories(filtered);
  };

  const handleCategoryClick = (category: Category) => {
    navigate(`/category/${category.id}`);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-600 font-medium">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-900 mb-4">
            知识分类
          </h1>
          <p className="text-xl text-blue-700 mb-8 max-w-2xl mx-auto">
            探索不同领域的概念，从心理学到哲学，从经济学到科学
          </p>
        </div>

        {/* Search and Controls */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-blue-200 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-blue-400" />
                <input
                  type="text"
                  placeholder="搜索分类..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-4 py-3 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-blue-400 hover:bg-blue-50'
                }`}
              >
                <Grid className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-blue-400 hover:bg-blue-50'
                }`}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Categories Count */}
        <div className="mb-6">
          <p className="text-blue-700 font-medium">
            共找到 {filteredCategories.length} 个分类
          </p>
        </div>

        {/* Categories Grid/List */}
        {filteredCategories.length > 0 ? (
          <div className={viewMode === 'grid' ? 
            'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 
            'space-y-4'
          }>
            {filteredCategories.map((category) => (
              viewMode === 'grid' ? (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onClick={() => handleCategoryClick(category)}
                />
              ) : (
                <div
                  key={category.id}
                  onClick={() => handleCategoryClick(category)}
                  className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-blue-200 hover:border-blue-300 hover:shadow-lg transition-all cursor-pointer"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl">{category.icon}</div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-blue-900 mb-2">
                        {category.name}
                      </h3>
                      <p className="text-blue-700 mb-3">
                        {category.description}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-blue-600">
                        <span className="flex items-center space-x-1">
                          <BookOpen className="h-4 w-4" />
                          <span>{category.conceptCount} 个概念</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-blue-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-blue-900 mb-2">未找到分类</h3>
            <p className="text-blue-600 mb-6">
              没有找到匹配的分类，请尝试其他关键词
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              清除搜索
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default CategoriesPage;
