import React from 'react';
import { Eye, Heart, Tag } from 'lucide-react';
import { ConceptCardProps } from '../types';
import { dataService } from '../services/dataService';

const ConceptCard: React.FC<ConceptCardProps> = ({ 
  concept, 
  category, 
  showCategory = true, 
  onClick 
}) => {
  const conceptCategory = category || dataService.getCategoryById(concept.categoryId);
  
  const handleClick = () => {
    if (onClick) {
      onClick(concept);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case '简单':
        return 'bg-green-100 text-green-800';
      case '中等':
        return 'bg-yellow-100 text-yellow-800';
      case '困难':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div 
      onClick={handleClick}
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md hover:border-blue-200 transition-all duration-200 cursor-pointer group"
    >
      {/* 头部信息 */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
            {concept.title}
          </h3>
          {showCategory && conceptCategory && (
            <div className="flex items-center text-sm text-gray-600 mb-2">
              <span className="mr-2">{conceptCategory.icon}</span>
              <span>{conceptCategory.name}</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(concept.difficulty)}`}>
            {concept.difficulty}
          </span>
        </div>
      </div>

      {/* 概念摘要 */}
      <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-2">
        {concept.summary}
      </p>

      {/* 标签 */}
      {concept.tags.length > 0 && (
        <div className="flex items-center flex-wrap gap-2 mb-4">
          <Tag className="w-4 h-4 text-gray-400" />
          {concept.tags.slice(0, 3).map((tag, index) => (
            <span 
              key={index}
              className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-md"
            >
              {tag}
            </span>
          ))}
          {concept.tags.length > 3 && (
            <span className="text-xs text-gray-400">
              +{concept.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* 底部统计信息 */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <Eye className="w-4 h-4 mr-1" />
            <span>{concept.viewCount.toLocaleString()}</span>
          </div>
          <div className="flex items-center">
            <Heart className="w-4 h-4 mr-1" />
            <span>{concept.likeCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConceptCard;
