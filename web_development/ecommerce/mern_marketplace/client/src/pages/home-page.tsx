import { useQuery } from "@tanstack/react-query";
import HeroBanner from "@/components/home/hero-banner";
import FeaturedCategories from "@/components/products/featured-categories";
import ProductGrid from "@/components/products/product-grid";
import PromoBanner from "@/components/home/promo-banner";
import FeatureHighlights from "@/components/home/feature-highlights";
import { Skeleton } from "@/components/ui/skeleton";
import { Category, Product } from "@shared/schema";

const HomePage = () => {
  const { data: categories, isLoading: isCategoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: featuredProducts, isLoading: isFeaturedLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { featured: true }],
    queryFn: async () => {
      const res = await fetch("/api/products?featured=true");
      if (!res.ok) throw new Error("Failed to fetch featured products");
      return res.json();
    },
  });

  const { data: bestsellerProducts, isLoading: isBestsellersLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { bestseller: true }],
    queryFn: async () => {
      const res = await fetch("/api/products?bestseller=true");
      if (!res.ok) throw new Error("Failed to fetch bestseller products");
      return res.json();
    },
  });

  return (
    <div className="bg-gray-50">
      <HeroBanner />
      
      {/* Featured categories */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">Shop By Category</h2>
          
          {isCategoriesLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex flex-col items-center">
                  <Skeleton className="w-16 h-16 rounded-full mb-4" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
            </div>
          ) : (
            <FeaturedCategories categories={categories || []} />
          )}
        </div>
      </section>
      
      {/* Trending products */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Trending Products</h2>
            <a href="/products" className="text-primary hover:text-primary-700 font-medium flex items-center">
              View All <i className="fas fa-arrow-right ml-2"></i>
            </a>
          </div>

          {isFeaturedLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg p-4">
                  <Skeleton className="w-full h-48 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3 mb-4" />
                  <Skeleton className="h-6 w-24" />
                </div>
              ))}
            </div>
          ) : (
            <ProductGrid products={featuredProducts || []} />
          )}
        </div>
      </section>
      
      {/* Special offer banner */}
      <PromoBanner />
      
      {/* Bestsellers */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Bestsellers</h2>
            <a href="/products" className="text-primary hover:text-primary-700 font-medium flex items-center">
              View All <i className="fas fa-arrow-right ml-2"></i>
            </a>
          </div>

          {isBestsellersLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg p-4">
                  <Skeleton className="w-full h-48 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3 mb-4" />
                  <Skeleton className="h-6 w-24" />
                </div>
              ))}
            </div>
          ) : (
            <ProductGrid products={bestsellerProducts || []} />
          )}
        </div>
      </section>
      
      {/* Features */}
      <FeatureHighlights />
    </div>
  );
};

export default HomePage;
