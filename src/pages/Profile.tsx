import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, Clock, Settings, User, BookOpen, Trash2, Search } from 'lucide-react';
import Header from '../components/Header';
import ConceptCard from '../components/ConceptCard';
import { useAuth } from '../contexts/AuthContext';
import { Concept } from '../types';
import { dataService } from '../services/dataService';
import { useSEO } from '../hooks/useSEO';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'favorites' | 'history' | 'settings'>('favorites');
  const [favorites, setFavorites] = useState<Concept[]>([]);
  const [history, setHistory] = useState<Concept[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useSEO({
    title: '个人中心',
    description: '管理你的收藏、浏览历史与偏好设置，打造专属的概念学习清单。',
    keywords: ['个人中心', '收藏', '浏览历史', '概念词典'],
  });

  useEffect(() => {
    loadUserData();
    // 根据URL参数设置活动标签页
    const tab = searchParams.get('tab') as 'favorites' | 'history' | 'settings';
    if (tab && ['favorites', 'history', 'settings'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      // 从localStorage获取收藏和历史记录
      const favoriteIds = JSON.parse(localStorage.getItem('favorites') || '[]');
      const historyIds = JSON.parse(localStorage.getItem('browsing_history') || '[]');
      
      const allConcepts = await dataService.getConcepts();
      
      const favoritesConcepts = allConcepts.filter(concept => favoriteIds.includes(concept.id));
      const historyConcepts = allConcepts.filter(concept => historyIds.includes(concept.id));
      
      setFavorites(favoritesConcepts);
      setHistory(historyConcepts);
    } catch (error) {
      console.error('加载用户数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const removeFavorite = (conceptId: string) => {
    const updatedFavorites = favorites.filter(concept => concept.id !== conceptId);
    setFavorites(updatedFavorites);
    
    const favoriteIds = updatedFavorites.map(concept => concept.id);
    localStorage.setItem('favorites', JSON.stringify(favoriteIds));
  };

  const removeFromHistory = (conceptId: string) => {
    const updatedHistory = history.filter(concept => concept.id !== conceptId);
    setHistory(updatedHistory);
    
    const historyIds = updatedHistory.map(concept => concept.id);
    localStorage.setItem('browsing_history', JSON.stringify(historyIds));
  };

  const clearAllHistory = () => {
    setHistory([]);
    localStorage.removeItem('browsing_history');
  };

  const clearAllFavorites = () => {
    setFavorites([]);
    localStorage.removeItem('favorites');
  };

  const filteredFavorites = favorites.filter(concept =>
    concept.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    concept.summary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredHistory = history.filter(concept =>
    concept.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    concept.summary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <User className="h-16 w-16 text-blue-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">请先登录</h2>
            <p className="text-gray-600 mb-8">登录后可以查看您的收藏和浏览历史</p>
            <Link
              to="/"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              返回首页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 用户信息 */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user.username}</h1>
              <p className="text-gray-600">{user.email}</p>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                <span className="flex items-center">
                  <Heart className="h-4 w-4 mr-1" />
                  {favorites.length} 个收藏
                </span>
                <span className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  {history.length} 条历史
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 标签页导航 */}
        <div className="bg-white rounded-xl shadow-lg mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('favorites')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'favorites'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Heart className="h-4 w-4 inline mr-2" />
                我的收藏
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'history'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Clock className="h-4 w-4 inline mr-2" />
                浏览历史
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'settings'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Settings className="h-4 w-4 inline mr-2" />
                设置
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* 收藏标签页 */}
            {activeTab === 'favorites' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">我的收藏</h2>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="搜索收藏..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    {favorites.length > 0 && (
                      <button
                        onClick={clearAllFavorites}
                        className="flex items-center px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        清空收藏
                      </button>
                    )}
                  </div>
                </div>
                
                {isLoading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-gray-500 mt-2">加载中...</p>
                  </div>
                ) : filteredFavorites.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredFavorites.map((concept) => (
                      <div key={concept.id} className="relative">
                        <ConceptCard concept={concept} />
                        <button
                          onClick={() => removeFavorite(concept.id)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                          title="取消收藏"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Heart className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">暂无收藏内容</p>
                  </div>
                )}
              </div>
            )}

            {/* 历史标签页 */}
            {activeTab === 'history' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">浏览历史</h2>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="搜索历史..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    {history.length > 0 && (
                      <button
                        onClick={clearAllHistory}
                        className="flex items-center px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        清空历史
                      </button>
                    )}
                  </div>
                </div>
                
                {isLoading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-gray-500 mt-2">加载中...</p>
                  </div>
                ) : filteredHistory.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredHistory.map((concept) => (
                      <div key={concept.id} className="relative">
                        <ConceptCard concept={concept} />
                        <button
                          onClick={() => removeFromHistory(concept.id)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                          title="从历史中删除"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Clock className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">暂无浏览历史</p>
                  </div>
                )}
              </div>
            )}

            {/* 设置标签页 */}
            {activeTab === 'settings' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">账户设置</h2>
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">个人信息</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">用户名</label>
                        <input
                          type="text"
                          value={user.username}
                          disabled
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">邮箱</label>
                        <input
                          type="email"
                          value={user.email}
                          disabled
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 text-gray-500"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">数据管理</h3>
                    <div className="space-y-3">
                      <button
                        onClick={clearAllFavorites}
                        className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      >
                        清空所有收藏
                      </button>
                      <button
                        onClick={clearAllHistory}
                        className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      >
                        清空浏览历史
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
