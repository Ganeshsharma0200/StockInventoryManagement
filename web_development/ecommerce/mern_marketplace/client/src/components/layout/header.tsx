import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/lib/cart-context";
import { useQuery } from "@tanstack/react-query";
import { Category } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Menu, Search, ShoppingCart, User, ChevronDown, Heart } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const Header = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [, navigate] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logoutMutation } = useAuth();
  const { openCart, itemCount } = useCart();

  // Get categories for the category menu
  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery("");
    }
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  // Close mobile menu when navigating
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [useLocation()[0]]);

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      {/* Top navbar with branding and main navigation */}
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <span className="text-2xl font-bold"><span className="text-blue-600">Sudha</span> <span className="text-yellow-400">Enterprise</span></span>
        </Link>

        {/* Search bar - visible on desktop */}
        <div className="hidden md:flex flex-1 mx-8">
          <form onSubmit={handleSearch} className="relative w-full max-w-xl">
            <Input
              type="text"
              placeholder="Search for products, brands and more..."
              className="w-full pr-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary"
            >
              <Search className="h-5 w-5" />
            </button>
          </form>
        </div>

        {/* Navigation links for desktop */}
        <nav className="hidden md:flex items-center space-x-6">
          <Link href="/products/category/2" className="text-gray-600 hover:text-primary font-medium">
            <Heart className="inline-block mr-1 h-4 w-4" /> Wishlist
          </Link>
          <button
            onClick={openCart}
            className="text-gray-600 hover:text-primary font-medium relative"
          >
            <ShoppingCart className="inline-block mr-1 h-4 w-4" /> Cart
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-secondary-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="text-gray-600 hover:text-primary font-medium flex items-center">
                  <User className="inline-block mr-1 h-4 w-4" />
                  {user.username}
                  <ChevronDown className="ml-1 h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer">My Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile?tab=orders" className="cursor-pointer">My Orders</Link>
                </DropdownMenuItem>
                {user.isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="cursor-pointer">Admin Dashboard</Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/auth" className="text-gray-600 hover:text-primary font-medium">
              <User className="inline-block mr-1 h-4 w-4" /> Sign In
            </Link>
          )}
        </nav>

        {/* Mobile menu button */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" className="md:hidden">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle>
                <Link href="/" className="flex items-center">
                  <span className="text-2xl font-bold"><span className="text-blue-600">sudha</span><span className="text-yellow-400">enterprise</span></span>
                </Link>
              </SheetTitle>
            </SheetHeader>
            <div className="py-4">
              <form onSubmit={handleSearch} className="mb-4">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pr-10"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400"
                  >
                    <Search className="h-5 w-5" />
                  </button>
                </div>
              </form>
              <nav className="flex flex-col space-y-4">
                <Link href="/products" className="text-gray-600 font-medium py-2">
                  All Products
                </Link>
                {categories?.map((category) => (
                  <Link
                    key={category.id}
                    href={`/products/category/${category.id}`}
                    className="text-gray-600 font-medium py-2 flex items-center"
                  >
                    {category.name}
                  </Link>
                ))}
                <Separator />
                <Link href="/products/category/2" className="text-gray-600 font-medium py-2">
                  <Heart className="inline-block mr-2 h-4 w-4" /> Wishlist
                </Link>
                <Link href="/cart" className="text-gray-600 font-medium py-2 flex justify-between">
                  <span><ShoppingCart className="inline-block mr-2 h-4 w-4" /> Cart</span>
                  {itemCount > 0 && (
                    <span className="bg-secondary-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </Link>
                <Separator />
                {user ? (
                  <>
                    <Link href="/profile" className="text-gray-600 font-medium py-2">
                      <User className="inline-block mr-2 h-4 w-4" /> My Profile
                    </Link>
                    <Link href="/profile?tab=orders" className="text-gray-600 font-medium py-2">
                      My Orders
                    </Link>
                    {user.isAdmin && (
                      <Link href="/admin" className="text-gray-600 font-medium py-2">
                        Admin Dashboard
                      </Link>
                    )}
                    <button onClick={handleLogout} className="text-gray-600 font-medium py-2 text-left">
                      Logout
                    </button>
                  </>
                ) : (
                  <Link href="/auth" className="text-gray-600 font-medium py-2">
                    <User className="inline-block mr-2 h-4 w-4" /> Sign In
                  </Link>
                )}
              </nav>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Secondary navbar with categories - desktop only */}
      <div className="hidden md:block border-t border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            {/* Categories dropdown */}
            <div className="relative group">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="py-3 px-4 text-gray-700 font-medium flex items-center hover:text-primary focus:outline-none">
                    <Menu className="mr-2 h-5 w-5" /> Categories <ChevronDown className="ml-2 h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {categories?.map((category) => (
                    <DropdownMenuItem key={category.id} asChild>
                      <Link href={`/products/category/${category.id}`} className="cursor-pointer">
                        {category.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Quick links */}
            <div className="flex space-x-8">
              <Link href="/products?new=true" className="py-3 text-gray-600 hover:text-primary font-medium">
                New Arrivals
              </Link>
              <Link href="/products?featured=true" className="py-3 text-gray-600 hover:text-primary font-medium">
                Deals
              </Link>
              <Link href="/products?bestseller=true" className="py-3 text-gray-600 hover:text-primary font-medium">
                Bestsellers
              </Link>
              <Link href="/products?sale=true" className="py-3 text-secondary-500 hover:text-secondary-600 font-semibold">
                Sale
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
