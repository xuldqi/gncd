import React from 'react';
import { ChevronRight } from 'lucide-react';
import { CategoryCardProps } from '../types';

const CategoryCard: React.FC<CategoryCardProps> = ({ category, onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick(category);
    }
  };

  return (
    <div 
      onClick={handleClick}
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md hover:border-blue-200 transition-all duration-200 cursor-pointer group"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* 分类图标 */}
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-2xl group-hover:bg-blue-100 transition-colors">
            {category.icon}
          </div>
          
          {/* 分类信息 */}
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-1">
              {category.name}
            </h3>
            <p className="text-sm text-gray-600 mb-2">
              {category.description}
            </p>
            <div className="flex items-center text-sm text-gray-500">
              <span>{category.conceptCount} 个概念</span>
            </div>
          </div>
        </div>
        
        {/* 箭头图标 */}
        <div className="text-gray-400 group-hover:text-blue-600 transition-colors">
          <ChevronRight className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
};

export default CategoryCard;