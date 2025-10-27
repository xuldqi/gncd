import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Grid, List, SortAsc, SortDesc, Filter } from 'lucide-react';
import Header from '../components/Header';
import { Concept, Category } from '../types';
import { dataService } from '../services/dataService';
import ConceptCard from '../components/ConceptCard';
import { useSEO } from '../hooks/useSEO';

type SortOption = 'title' | 'views' | 'likes' | 'difficulty';
type SortOrder = 'asc' | 'desc';
type ViewMode = 'grid' | 'list';

const CategoryView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [category, setCategory] = useState<Category | null>(null);
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [filteredConcepts, setFilteredConcepts] = useState<Concept[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('title');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [showFilters, setShowFilters] = useState(false);

  const difficulties = ['初级', '中级', '高级'];

  useSEO({
    title: category ? `${category.name}` : '分类浏览',
    description: category
      ? `${category.name} 分类目前收录 ${concepts.length} 个概念，帮助你快速掌握相关定律与原理。`
      : '浏览概念词典的分类，探索不同领域的核心定律与原理。',
    keywords: category
      ? [category.name, '分类', '概念词典']
      : ['分类', '概念词典', '知识导航'],
  });

  useEffect(() => {
    if (id) {
      loadCategoryData(id);
    }
  }, [id]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [concepts, selectedDifficulty, sortBy, sortOrder]);

  const loadCategoryData = async (categoryId: string) => {
    try {
      setIsLoading(true);
      
      // 模拟加载延迟
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // 根据ID或名称查找分类
      const categories = dataService.getCategories();
      const foundCategory = categories.find(cat => cat.id === categoryId || cat.name === categoryId);
      
      if (foundCategory) {
        setCategory(foundCategory);
        const conceptsData = dataService.getConceptsByCategory(foundCategory.id);
        setConcepts(conceptsData);
      }
    } catch (error) {
      console.error('加载分类数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...concepts];

    // 应用难度过滤
    if (selectedDifficulty !== 'all') {
      filtered = filtered.filter(concept => concept.difficulty === selectedDifficulty);
    }

    // 应用排序
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'views':
          comparison = a.viewCount - b.viewCount;
          break;
        case 'likes':
          comparison = a.likeCount - b.likeCount;
          break;
        case 'difficulty':
          const difficultyOrder = { '初级': 1, '中级': 2, '高级': 3 };
          comparison = difficultyOrder[a.difficulty as keyof typeof difficultyOrder] - 
                      difficultyOrder[b.difficulty as keyof typeof difficultyOrder];
          break;
        case 'title':
        default:
          comparison = a.title.localeCompare(b.title);
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredConcepts(filtered);
  };

  const handleConceptClick = (concept: Concept) => {
    navigate(`/concept/${concept.id}`);
  };

  const clearFilters = () => {
    setSelectedDifficulty('all');
    setSortBy('title');
    setSortOrder('asc');
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case '初级': return 'bg-green-100 text-green-800';
      case '中级': return 'bg-yellow-100 text-yellow-800';
      case '高级': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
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

  if (!category) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-16 w-16 text-blue-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-blue-900 mb-2">分类不存在</h2>
          <p className="text-blue-600 mb-6">抱歉，您访问的分类不存在。</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-blue-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-blue-600" />
              </button>
              <div className="flex items-center space-x-3">
                <BookOpen className="h-6 w-6 text-blue-600" />
                <Link to="/" className="text-xl font-bold text-blue-900 hover:text-blue-700">
                  概念词典
                </Link>
              </div>
            </div>
            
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
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-blue-200 mb-8">
          <div className="text-center">
            <div className="text-4xl mb-4">{category.icon}</div>
            <h1 className="text-3xl font-bold text-blue-900 mb-4">{category.name}</h1>
            <p className="text-lg text-blue-700 mb-6 max-w-2xl mx-auto">
              {category.description}
            </p>
            <div className="flex items-center justify-center space-x-6 text-sm text-blue-600">
              <div className="flex items-center space-x-1">
                <BookOpen className="h-4 w-4" />
                <span>{filteredConcepts.length} 个概念</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Controls */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-blue-200 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
              >
                <Filter className="h-4 w-4" />
                <span>筛选</span>
              </button>
              
              {(selectedDifficulty !== 'all' || sortBy !== 'title') && (
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-800 underline"
                >
                  清除筛选
                </button>
              )}
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-blue-700">排序:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-1 border border-blue-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="title">标题</option>
                  <option value="difficulty">难度</option>
                  <option value="views">浏览量</option>
                  <option value="likes">点赞数</option>
                </select>
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="p-1 hover:bg-blue-100 rounded transition-colors"
                >
                  {sortOrder === 'asc' ? (
                    <SortAsc className="h-4 w-4 text-blue-600" />
                  ) : (
                    <SortDesc className="h-4 w-4 text-blue-600" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Filter Options */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-blue-200">
              <div className="max-w-md">
                <label className="block text-sm font-medium text-blue-700 mb-2">难度</label>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">全部难度</option>
                  {difficulties.map((difficulty) => (
                    <option key={difficulty} value={difficulty}>
                      {difficulty}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Concepts */}
        {filteredConcepts.length > 0 ? (
          <div className={viewMode === 'grid' ? 
            'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 
            'space-y-4'
          }>
            {filteredConcepts.map((concept) => (
              viewMode === 'grid' ? (
                <ConceptCard
                  key={concept.id}
                  concept={concept}
                  onClick={() => handleConceptClick(concept)}
                />
              ) : (
                <div
                  key={concept.id}
                  onClick={() => handleConceptClick(concept)}
                  className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-blue-200 hover:border-blue-300 hover:shadow-lg transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-blue-900 mb-2">
                        {concept.title}
                      </h3>
                      <p className="text-blue-700 mb-4 line-clamp-2">
                        {concept.summary}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-blue-600">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(concept.difficulty)}`}>
                          {concept.difficulty}
                        </span>
                        <span>{concept.viewCount} 浏览</span>
                        <span>{concept.likeCount || 0} 点赞</span>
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
            <h3 className="text-xl font-semibold text-blue-900 mb-2">暂无概念</h3>
            <p className="text-blue-600 mb-6">
              该分类下暂时没有概念，或者被筛选条件过滤了
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              清除筛选条件
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default CategoryView;
