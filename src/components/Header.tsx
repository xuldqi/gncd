import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, BookOpen } from 'lucide-react';

const Header: React.FC = () => {
  const navigate = useNavigate();

  const handleSearchClick = () => {
    navigate('/search');
  };

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">概念词典</span>
            </Link>

            {/* 导航菜单 */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link
                to="/"
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                首页
              </Link>
              <button
                onClick={handleSearchClick}
                className="flex items-center space-x-1 text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>搜索</span>
              </button>
              <Link
                to="/categories"
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                分类浏览
              </Link>
            </nav>


          </div>
        </div>

        {/* 移动端导航 */}
        <div className="md:hidden border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <nav className="flex items-center justify-around">
              <Link
                to="/"
                className="flex flex-col items-center space-y-1 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <BookOpen className="w-5 h-5" />
                <span className="text-xs">首页</span>
              </Link>
              <button
                onClick={handleSearchClick}
                className="flex flex-col items-center space-y-1 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <Search className="w-5 h-5" />
                <span className="text-xs">搜索</span>
              </button>
              <Link
                to="/categories"
                className="flex flex-col items-center space-y-1 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <BookOpen className="w-5 h-5" />
                <span className="text-xs">分类</span>
              </Link>

            </nav>
          </div>
        </div>
      </header>


    </>
  );
};

export default Header;