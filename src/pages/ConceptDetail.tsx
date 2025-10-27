import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Heart,
  Share2,
  Eye,
  Tag,
  User,
  ChevronRight,
  Star,
  ThumbsUp
} from 'lucide-react';
import { Concept } from '../types';
import { dataService } from '../services/dataService';
import Header from '../components/Header';
import ConceptCard from '../components/ConceptCard';
import { useSEO } from '../hooks/useSEO';

const ConceptDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [concept, setConcept] = useState<Concept | null>(null);
  const [relatedConcepts, setRelatedConcepts] = useState<Concept[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useSEO({
    title: concept?.title,
    description: concept?.summary,
    keywords: concept ? [concept.title, ...(concept.tags?.slice(0, 5) ?? [])] : undefined,
    type: 'article',
  });

  useEffect(() => {
    if (id) {
      loadConceptDetail(id);
      checkFavoriteStatus(id);
      addToHistory(id);
    }
  }, [id]);

  const loadConceptDetail = async (conceptId: string) => {
    try {
      setIsLoading(true);
      
      // 模拟加载延迟
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const conceptData = dataService.getConceptById(conceptId);
      if (conceptData) {
        setConcept(conceptData);
        setLikeCount(conceptData.likeCount || 0);
        
        // 获取相关概念（同分类的其他概念）
        const related = dataService.getConceptsByCategory(conceptData.categoryId)
          .filter(c => c.id !== conceptId)
          .slice(0, 6);
        setRelatedConcepts(related);
        
        // 增加浏览量
        dataService.incrementViewCount(conceptId);
      }
    } catch (error) {
      console.error('加载词条详情失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkFavoriteStatus = (conceptId: string) => {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    setIsFavorited(favorites.includes(conceptId));
  };

  const addToHistory = (conceptId: string) => {
    const history = JSON.parse(localStorage.getItem('viewHistory') || '[]');
    const newHistory = [conceptId, ...history.filter((id: string) => id !== conceptId)].slice(0, 50);
    localStorage.setItem('viewHistory', JSON.stringify(newHistory));
  };

  const toggleFavorite = () => {
    if (!concept) return;
    
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    let newFavorites;
    
    if (isFavorited) {
      newFavorites = favorites.filter((id: string) => id !== concept.id);
    } else {
      newFavorites = [...favorites, concept.id];
    }
    
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
    setIsFavorited(!isFavorited);
  };

  const toggleLike = () => {
    if (!concept) return;
    
    const likes = JSON.parse(localStorage.getItem('likes') || '{}');
    const isCurrentlyLiked = likes[concept.id] || false;
    
    likes[concept.id] = !isCurrentlyLiked;
    localStorage.setItem('likes', JSON.stringify(likes));
    
    setIsLiked(!isCurrentlyLiked);
    setLikeCount(prev => isCurrentlyLiked ? prev - 1 : prev + 1);
  };

  const handleShare = async () => {
    if (!concept) return;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: concept.title,
          text: concept.summary,
          url: window.location.href,
        });
      } catch (error) {
        console.log('分享取消');
      }
    } else {
      // 复制链接到剪贴板
      navigator.clipboard.writeText(window.location.href);
      alert('链接已复制到剪贴板');
    }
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

  if (!concept) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-16 w-16 text-blue-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-blue-900 mb-2">词条不存在</h2>
          <p className="text-blue-600 mb-6">抱歉，您访问的词条不存在或已被删除。</p>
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
                onClick={() => navigate(-1)}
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
            <div className="flex items-center space-x-3">
              <button
                onClick={toggleLike}
                className={`p-2 rounded-lg transition-colors ${
                  isLiked ? 'bg-red-100 text-red-600' : 'hover:bg-blue-100 text-blue-600'
                }`}
              >
                <ThumbsUp className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={toggleFavorite}
                className={`p-2 rounded-lg transition-colors ${
                  isFavorited ? 'bg-red-100 text-red-600' : 'hover:bg-blue-100 text-blue-600'
                }`}
              >
                <Heart className={`h-5 w-5 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={handleShare}
                className="p-2 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
              >
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-blue-600 mb-6">
          <Link to="/" className="hover:text-blue-800">首页</Link>
          <ChevronRight className="h-4 w-4" />
          <Link to={`/category/${concept.categoryId}`} className="hover:text-blue-800">
            {dataService.getCategoryById(concept.categoryId)?.name || '未知分类'}
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-blue-800 font-medium">{concept.title}</span>
        </nav>

        {/* Concept Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-blue-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
                {concept.title}
              </h1>
              <p className="text-lg text-blue-700 leading-relaxed mb-6">
                {concept.summary}
              </p>
            </div>
          </div>

          {/* Meta Information */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-blue-600">
            <div className="flex items-center space-x-1">
              <Tag className="h-4 w-4" />
              <span>{dataService.getCategoryById(concept.categoryId)?.name || '未知分类'}</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(concept.difficulty)}`}>
                {concept.difficulty}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <Eye className="h-4 w-4" />
              <span>{concept.viewCount} 浏览</span>
            </div>
            <div className="flex items-center space-x-1">
              <ThumbsUp className="h-4 w-4" />
              <span>{likeCount} 点赞</span>
            </div>
          </div>

          {/* Tags */}
          {concept.tags && concept.tags.length > 0 && (
            <div className="mt-6">
              <div className="flex flex-wrap gap-2">
                {concept.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Concept Content */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-blue-200 mb-8">
          <div className="prose prose-blue max-w-none">
            <div className="text-blue-900 leading-relaxed whitespace-pre-line">
              {concept.content}
            </div>
          </div>
        </div>

        {/* Related Concepts */}
        {relatedConcepts.length > 0 && (
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-blue-900 mb-6 flex items-center">
              <Star className="h-6 w-6 mr-2" />
              相关概念
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedConcepts.map((relatedConcept) => (
                <ConceptCard
                  key={relatedConcept.id}
                  concept={relatedConcept}
                  onClick={() => navigate(`/concept/${relatedConcept.id}`)}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default ConceptDetail;
