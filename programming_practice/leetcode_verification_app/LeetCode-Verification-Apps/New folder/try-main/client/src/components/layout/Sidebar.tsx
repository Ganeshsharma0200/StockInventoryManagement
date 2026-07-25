import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useDatasets } from "@/hooks/useDataset";
import { 
  Home, Database, BarChart2, Zap, 
  MessageCircle, LogOut, Menu, X, User
} from "lucide-react";

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { datasets } = useDatasets();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Handle mobile menu toggle
  const toggleMobileMenu = () => {
    setMobileMenuOpen(prev => !prev);
  };

  // Close mobile menu (to be called after navigation)
  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // Sidebar visibility classes for mobile
  const sidebarClasses = `w-full md:w-64 bg-white border-r border-neutral-200 md:h-screen flex-shrink-0 flex flex-col md:flex transition-all
    ${mobileMenuOpen ? 'fixed inset-0 z-50' : 'hidden md:flex'}`;

  return (
    <>
      {/* Mobile menu button - only visible on mobile */}
      <button 
        id="mobileMenuBtn" 
        onClick={toggleMobileMenu}
        className="md:hidden text-neutral-500 fixed top-4 left-4 z-40 bg-white rounded-md p-2 shadow-sm"
      >
        <Menu size={24} />
      </button>

      <aside className={sidebarClasses}>
        <div className="p-4 border-b border-neutral-200 flex items-center">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded bg-primary flex items-center justify-center">
              <BarChart2 className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-semibold text-neutral-800">DataInsight</h1>
          </div>
          <button
            onClick={closeMobileMenu}
            className="ml-auto md:hidden text-neutral-500"
          >
            <X size={20} />
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto p-4">
          <div className="space-y-1">
            <Link href="/" onClick={closeMobileMenu}>
              <a className={`block py-2 px-4 rounded-lg font-medium ${
                location === "/" 
                  ? "bg-primary text-white" 
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}>
                <Home className="inline-block mr-3" size={18} />
                Dashboard
              </a>
            </Link>
            <Link href="/datasets" onClick={closeMobileMenu}>
              <a className={`block py-2 px-4 rounded-lg font-medium ${
                location === "/datasets" 
                  ? "bg-primary text-white" 
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}>
                <Database className="inline-block mr-3" size={18} />
                Data Sets
              </a>
            </Link>
            <Link href="/visualizations" onClick={closeMobileMenu}>
              <a className={`block py-2 px-4 rounded-lg font-medium ${
                location === "/visualizations" 
                  ? "bg-primary text-white" 
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}>
                <BarChart2 className="inline-block mr-3" size={18} />
                Visualizations
              </a>
            </Link>
            <Link href="/insights" onClick={closeMobileMenu}>
              <a className={`block py-2 px-4 rounded-lg font-medium ${
                location === "/insights" 
                  ? "bg-primary text-white" 
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}>
                <Zap className="inline-block mr-3" size={18} />
                Insights
              </a>
            </Link>
            <Link href="/datachat" onClick={closeMobileMenu}>
              <a className={`block py-2 px-4 rounded-lg font-medium ${
                location === "/datachat" 
                  ? "bg-primary text-white" 
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}>
                <MessageCircle className="inline-block mr-3" size={18} />
                DataChat
              </a>
            </Link>
          </div>

          {datasets && datasets.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">
                Your Data
              </h3>
              <div className="space-y-1">
                {datasets.map(dataset => (
                  <Link 
                    key={dataset.id} 
                    href={`/datasets/${dataset.id}`}
                    onClick={closeMobileMenu}
                  >
                    <a className="block py-2 px-4 rounded-lg text-neutral-700 hover:bg-neutral-100 font-medium truncate">
                      <Database className="inline-block mr-3 text-neutral-400" size={18} />
                      {dataset.name}
                    </a>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </nav>
        
        <div className="p-4 border-t border-neutral-200">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-neutral-200 flex items-center justify-center">
              {user?.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user?.name || "User"} 
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-neutral-500" />
              )}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-neutral-800">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-neutral-500">
                {user?.role || "Designer"}
              </p>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="ml-auto text-neutral-500"
              onClick={() => logout()}
            >
              <LogOut size={18} />
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
