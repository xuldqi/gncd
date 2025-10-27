import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Search, Filter, SortAsc, SortDesc, BookOpen, ArrowLeft } from 'lucide-react';
import { Concept } from '../types';
import { dataService } from '../services/dataService';
import Header from '../components/Header';
import ConceptCard from '../components/ConceptCard';
import SearchBar from '../components/SearchBar';
import { useSEO } from '../hooks/useSEO';

type SortOption = 'relevance' | 'views' | 'likes' | 'title';
type SortOrder = 'asc' | 'desc';

const SearchResults: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const trimmedQuery = query.trim();
  const isAlphabeticalView = trimmedQuery === '';
  const defaultSortBy: SortOption = isAlphabeticalView ? 'title' : 'relevance';
  const defaultSortOrder: SortOrder = isAlphabeticalView ? 'asc' : 'desc';

  const [results, setResults] = useState<Concept[]>([]);
  const [filteredResults, setFilteredResults] = useState<Concept[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [showFilters, setShowFilters] = useState(false);
  const allConcepts = dataService.getConcepts();

  const categories = dataService.getCategories();
  const difficulties = ['初级', '中级', '高级'];
  const resultCount = filteredResults.length;

  useSEO({
    title: isAlphabeticalView
      ? '概念索引'
      : trimmedQuery
        ? `搜索 "${trimmedQuery}"`
        : '搜索结果',
    description: isAlphabeticalView
      ? `概念词典当前收录 ${allConcepts.length} 个概念，按首字母快速查找需要的定律与原理。`
      : `关于“${trimmedQuery}”的搜索结果，共找到 ${resultCount} 个相关概念，涵盖多个学科的关键法则。`,
    keywords: trimmedQuery
      ? [trimmedQuery, '概念搜索', '概念词典']
      : ['概念索引', '知识目录', '概念词典'],
  });

  useEffect(() => {
    const trimmed = query.trim();
    setIsLoading(true);

    if (trimmed) {
      if (sortBy === 'title') {
        setSortBy('relevance');
      }
      if (sortOrder === 'asc') {
        setSortOrder('desc');
      }
      performSearch(trimmed);
    } else {
      if (sortBy !== 'title') {
        setSortBy('title');
      }
      if (sortOrder !== 'asc') {
        setSortOrder('asc');
      }
      loadAllConcepts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [results, selectedCategory, selectedDifficulty, sortBy, sortOrder]);

  const performSearch = async (searchQuery: string) => {
    try {
      setIsLoading(true);
      
      // 模拟搜索延迟
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const searchResults = dataService.searchConcepts(searchQuery);
      setResults(searchResults.concepts);
      
      // 保存搜索历史
      dataService.addSearchHistory(searchQuery);
    } catch (error) {
      console.error('搜索失败:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFiltersAndSort = () => {
    let filtered = [...results];

    // 应用分类过滤
    if (selectedCategory && selectedCategory !== 'all') {
      filtered = filtered.filter(concept => concept.categoryId === selectedCategory);
    }

    // 应用难度过滤
    if (selectedDifficulty !== 'all') {
      filtered = filtered.filter(concept => concept.difficulty === selectedDifficulty);
    }

    // 应用排序
    const effectiveSortBy = sortBy === 'relevance' && trimmedQuery === '' ? 'title' : sortBy;
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (effectiveSortBy) {
        case 'views':
          comparison = a.viewCount - b.viewCount;
          break;
        case 'likes':
          comparison = a.likeCount - b.likeCount;
          break;
        case 'title':
          comparison = a.title.localeCompare(b.title, 'zh-Hans-CN');
          break;
        case 'relevance':
        default: {
          const aRelevance = calculateRelevance(a, trimmedQuery);
          const bRelevance = calculateRelevance(b, trimmedQuery);
          comparison = aRelevance - bRelevance;
          break;
        }
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredResults(filtered);
  };

  const loadAllConcepts = () => {
    setResults(allConcepts);
    setIsLoading(false);
  };

  const groupedConcepts = useMemo(() => {
    if (!isAlphabeticalView) {
      return { letters: [] as string[], groups: {} as Record<string, Concept[]> };
    }

    const groups: Record<string, Concept[]> = {};
    const getInitial = (title: string) => {
      const char = title?.charAt(0) || '#';
      const upper = char.toUpperCase();
      if (/^[A-Z]$/.test(upper)) return upper;
      const code = char.charCodeAt(0);
      if (code >= 19968 && code <= 40869) {
        const initialMap = [
          { letter: 'A', value: '阿' },
          { letter: 'B', value: '八' },
          { letter: 'C', value: '擦' },
          { letter: 'D', value: '搭' },
          { letter: 'E', value: '蛾' },
          { letter: 'F', value: '发' },
          { letter: 'G', value: '噶' },
          { letter: 'H', value: '哈' },
          { letter: 'J', value: '机' },
          { letter: 'K', value: '喀' },
          { letter: 'L', value: '垃' },
          { letter: 'M', value: '妈' },
          { letter: 'N', value: '拿' },
          { letter: 'O', value: '哦' },
          { letter: 'P', value: '啪' },
          { letter: 'Q', value: '期' },
          { letter: 'R', value: '然' },
          { letter: 'S', value: '撒' },
          { letter: 'T', value: '塌' },
          { letter: 'W', value: '挖' },
          { letter: 'X', value: '昔' },
          { letter: 'Y', value: '压' },
          { letter: 'Z', value: '匝' }
        ];
        for (let i = initialMap.length - 1; i >= 0; i--) {
          if (char.localeCompare(initialMap[i].value, 'zh-Hans-CN') >= 0) {
            return initialMap[i].letter;
          }
        }
      }
      return '#';
    };

    filteredResults.forEach(concept => {
      const initial = getInitial(concept.title);
      if (!groups[initial]) groups[initial] = [];
      groups[initial].push(concept);
    });

    const letters = Object.keys(groups).sort((a, b) => a.localeCompare(b, 'zh-Hans-CN'));
    letters.forEach(letter => {
      groups[letter].sort((a, b) => a.title.localeCompare(b.title, 'zh-Hans-CN'));
    });

    return { letters, groups };
  }, [filteredResults, isAlphabeticalView]);

  const handleLetterClick = useCallback((letter: string) => {
    const section = document.getElementById(`letter-${letter}`);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const calculateRelevance = (concept: Concept, searchQuery: string): number => {
    if (!searchQuery.trim()) return 0;
    const lowerQuery = searchQuery.toLowerCase();
    const lowerTitle = concept.title.toLowerCase();
    const lowerSummary = concept.summary.toLowerCase();
    const lowerContent = concept.content.toLowerCase();
    
    let score = 0;
    
    // 标题完全匹配
    if (lowerTitle === lowerQuery) score += 100;
    // 标题包含查询词
    else if (lowerTitle.includes(lowerQuery)) score += 50;
    
    // 摘要包含查询词
    if (lowerSummary.includes(lowerQuery)) score += 20;
    
    // 内容包含查询词
    if (lowerContent.includes(lowerQuery)) score += 10;
    
    // 标签匹配
    if (concept.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))) {
      score += 15;
    }
    
    return score;
  };

  const handleNewSearch = (newQuery: string) => {
    navigate(`/search?q=${encodeURIComponent(newQuery)}`);
  };

  const handleConceptClick = (concept: Concept) => {
    navigate(`/concept/${concept.id}`);
  };

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedDifficulty('all');
    if (trimmedQuery) {
      setSortBy('relevance');
      setSortOrder('desc');
    } else {
      setSortBy('title');
      setSortOrder('asc');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-600 font-medium">搜索中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="max-w-2xl mx-auto mb-6">
            <SearchBar onSearch={handleNewSearch} defaultValue={query} />
          </div>
          
          <div className="text-center">
            <h1 className="text-2xl font-bold text-blue-900 mb-2">
              {isAlphabeticalView ? '概念索引' : '搜索结果'}
            </h1>
            <p className="text-blue-600">
              {isAlphabeticalView ? (
                <>共收录 <span className="font-semibold text-blue-800">{filteredResults.length}</span> 个概念</>
              ) : (
                <>为 <span className="font-semibold text-blue-800">"{query}"</span> 找到 {filteredResults.length} 个结果</>
              )}
            </p>
          </div>
        </div>

        {/* Filters and Sort */}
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
              
              {(selectedCategory !== 'all' || selectedDifficulty !== 'all' || sortBy !== defaultSortBy || sortOrder !== defaultSortOrder) && (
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
                  {!isAlphabeticalView && <option value="relevance">相关性</option>}
                  <option value="views">浏览量</option>
                  <option value="likes">点赞数</option>
                  <option value="title">标题</option>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-blue-700 mb-2">分类</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">全部分类</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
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
            </div>
          )}
        </div>

        {/* Results */}
        {isAlphabeticalView && groupedConcepts.letters.length > 0 && (
          <div className="sticky top-20 z-10 mb-6 bg-blue-50/70 backdrop-blur rounded-xl border border-blue-200 px-4 py-3 flex flex-wrap gap-2">
            {groupedConcepts.letters.map((letter) => (
              <button
                key={letter}
                onClick={() => handleLetterClick(letter)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium text-blue-700 bg-white hover:bg-blue-100 transition-colors border border-blue-200"
              >
                {letter === '#' ? '#' : letter}
              </button>
            ))}
          </div>
        )}

        {filteredResults.length > 0 ? (
          isAlphabeticalView ? (
            <div className="space-y-6">
              {groupedConcepts.letters.map((letter) => (
                <section
                  key={letter}
                  id={`letter-${letter}`}
                  className="bg-white/90 backdrop-blur border border-blue-200 rounded-xl p-4"
                >
                  <div className="flex items-center mb-3">
                    <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
                      {letter}
                    </div>
                    <span className="ml-3 text-blue-900 font-semibold text-lg">
                      {letter === '#' ? '其它' : letter}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {groupedConcepts.groups[letter].map((concept) => (
                      <button
                        key={concept.id}
                        onClick={() => handleConceptClick(concept)}
                        className="text-left bg-blue-50/60 hover:bg-blue-100 transition-colors rounded-lg px-4 py-3 border border-blue-100"
                      >
                        <p className="font-medium text-blue-900 truncate">{concept.title}</p>
                        <p className="text-sm text-blue-600 line-clamp-2">{concept.summary}</p>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResults.map((concept) => (
                <ConceptCard
                  key={concept.id}
                  concept={concept}
                  onClick={() => handleConceptClick(concept)}
                  showCategory
                />
              ))}
            </div>
          )
        ) : (
          <div className="text-center py-12">
            <Search className="h-16 w-16 text-blue-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-blue-900 mb-2">没有找到相关结果</h3>
            <p className="text-blue-600 mb-6">
              尝试使用不同的关键词或调整筛选条件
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

export default SearchResults;
