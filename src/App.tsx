import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Home from "@/pages/Home";
import ConceptDetail from "@/pages/ConceptDetail";
import SearchResults from "@/pages/SearchResults";
import CategoryView from "@/pages/CategoryView";
import CategoriesPage from "@/pages/CategoriesPage";
import Profile from "@/pages/Profile";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/concept/:id" element={<ConceptDetail />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/category/:id" element={<CategoryView />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center"><div className="text-center"><h2 className="text-2xl font-bold text-blue-900 mb-2">页面不存在</h2><p className="text-blue-600">您访问的页面不存在</p></div></div>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
