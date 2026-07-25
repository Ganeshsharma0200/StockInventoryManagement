import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Settings, 
  LogOut,
  Home
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface AdminLayoutProps {
  children: ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const [location] = useLocation();
  const { logoutMutation } = useAuth();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const isActive = (path: string) => {
    return location === path;
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r hidden md:block">
        <div className="p-6">
          <Link href="/admin" className="flex items-center">
            <span className="text-xl font-bold"><span className="text-blue-600">Sudha</span> <span className="text-yellow-400">Enterprise</span></span>
            <span className="ml-2 bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-md">Admin</span>
          </Link>
        </div>

        <div className="px-3 py-2">
          <nav className="space-y-1">
            <Link href="/admin">
              <a className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                isActive("/admin") 
                  ? "bg-primary-50 text-primary-600" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}>
                <LayoutDashboard className="mr-3 h-5 w-5" />
                Dashboard
              </a>
            </Link>
            <Link href="/admin/products">
              <a className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                isActive("/admin/products") 
                  ? "bg-primary-50 text-primary-600" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}>
                <Package className="mr-3 h-5 w-5" />
                Products
              </a>
            </Link>
            <Link href="/admin/orders">
              <a className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                isActive("/admin/orders") 
                  ? "bg-primary-50 text-primary-600" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}>
                <ShoppingCart className="mr-3 h-5 w-5" />
                Orders
              </a>
            </Link>
            <Link href="/admin/users">
              <a className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                isActive("/admin/users") 
                  ? "bg-primary-50 text-primary-600" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}>
                <Users className="mr-3 h-5 w-5" />
                Users
              </a>
            </Link>
            <Link href="/admin/settings">
              <a className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${
                isActive("/admin/settings") 
                  ? "bg-primary-50 text-primary-600" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}>
                <Settings className="mr-3 h-5 w-5" />
                Settings
              </a>
            </Link>
          </nav>
        </div>

        <Separator className="my-4" />

        <div className="px-4 pb-6">
          <Link href="/">
            <a className="flex items-center px-2 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-100">
              <Home className="mr-3 h-5 w-5" />
              Back to Store
            </a>
          </Link>
          <Button 
            variant="ghost" 
            onClick={handleLogout} 
            className="w-full justify-start text-gray-600 px-2 mt-2"
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="bg-white border-b md:hidden">
          <div className="px-4 py-3 flex items-center justify-between">
            <Link href="/admin" className="flex items-center">
              <span className="text-xl font-bold"><span className="text-blue-600">sudha</span><span className="text-yellow-400">enterprise</span></span>
              <span className="ml-2 bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-md">Admin</span>
            </Link>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <div className="py-4">
                  <nav className="space-y-1">
                    <Link href="/admin">
                      <a className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
                        <LayoutDashboard className="mr-3 h-5 w-5" />
                        Dashboard
                      </a>
                    </Link>
                    <Link href="/admin/products">
                      <a className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
                        <Package className="mr-3 h-5 w-5" />
                        Products
                      </a>
                    </Link>
                    <Link href="/admin/orders">
                      <a className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
                        <ShoppingCart className="mr-3 h-5 w-5" />
                        Orders
                      </a>
                    </Link>
                    <Link href="/admin/users">
                      <a className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
                        <Users className="mr-3 h-5 w-5" />
                        Users
                      </a>
                    </Link>
                    <Link href="/admin/settings">
                      <a className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
                        <Settings className="mr-3 h-5 w-5" />
                        Settings
                      </a>
                    </Link>
                    <Separator className="my-4" />
                    <Link href="/">
                      <a className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
                        <Home className="mr-3 h-5 w-5" />
                        Back to Store
                      </a>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100 w-full text-left"
                    >
                      <LogOut className="mr-3 h-5 w-5" />
                      Sign Out
                    </button>
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
};

import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";

export default AdminLayout;
