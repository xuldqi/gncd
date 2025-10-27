import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shuffle, TrendingUp, BookOpen, Sparkles } from 'lucide-react';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import ConceptCard from '../components/ConceptCard';

import { Concept, Category } from '../types';
import { dataService } from '../services/dataService';
import { useSEO } from '../hooks/useSEO';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [randomConcepts, setRandomConcepts] = useState<Concept[]>([]);
  const [popularConcepts, setPopularConcepts] = useState<Concept[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  useSEO({
    title: '首页',
    description: '概念词典收录心理学、哲学、经济学、物理学等领域的定律与原理，助你快速掌握关键知识。',
    keywords: ['概念', '定律', '原理', '心理学', '经济学', '物理学'],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // 模拟加载延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const [randomData, popularData] = await Promise.all([
        Promise.resolve(dataService.getRandomConcepts(8)),
        Promise.resolve(dataService.getPopularConcepts(6))
      ]);
      
      setRandomConcepts(randomData);
      setPopularConcepts(popularData);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  const handleConceptClick = (concept: Concept) => {
    navigate(`/concept/${concept.id}`);
  };



  const refreshRandomConcepts = () => {
    const newRandomConcepts = dataService.getRandomConcepts(8);
    setRandomConcepts(newRandomConcepts);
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
        {/* Hero Section */}
        <section className="text-center mb-12">
          <h2 className="text-4xl font-bold text-blue-900 mb-4">
            探索知识的边界
          </h2>
          <p className="text-xl text-blue-700 mb-8 max-w-2xl mx-auto">
            发现心理学、哲学、经济学等领域的核心概念，拓展你的认知视野
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <SearchBar onSearch={handleSearch} />
          </div>
        </section>

        {/* Random Concepts Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-blue-900 flex items-center">
              <Sparkles className="h-6 w-6 mr-2" />
              发现更多
            </h3>
            <button
              onClick={refreshRandomConcepts}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Shuffle className="h-4 w-4" />
              <span>换一批</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {randomConcepts.map((concept) => (
              <ConceptCard
                key={concept.id}
                concept={concept}
                onClick={() => handleConceptClick(concept)}
              />
            ))}
          </div>
        </section>



        {/* Popular Concepts Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-blue-900 flex items-center">
              <TrendingUp className="h-6 w-6 mr-2" />
              热门词条
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularConcepts.map((concept) => (
              <ConceptCard
                key={concept.id}
                concept={concept}
                onClick={() => handleConceptClick(concept)}
              />
            ))}
          </div>
        </section>

        {/* Featured Section */}
        <section className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 border border-blue-200">
          <div className="text-center">
            <Sparkles className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-blue-900 mb-4">开启认知之旅</h3>
            <p className="text-blue-700 mb-6 max-w-2xl mx-auto">
              每个概念都是通往更深层理解的钥匙。从第一性原理到复杂的心理现象，
              让我们一起探索人类知识的精华。
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                心理学
              </span>
              <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                哲学
              </span>
              <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                经济学
              </span>
              <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                认知科学
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-blue-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <BookOpen className="h-6 w-6" />
              <span className="text-xl font-bold">概念词典</span>
            </div>
            <p className="text-blue-200">
              探索知识，拓展认知边界
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
