import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Product, Category } from "@shared/schema";
import ProductGrid from "@/components/products/product-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { CheckboxItem, CheckboxTrigger } from "@radix-ui/react-checkbox";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

const ProductsPage = () => {
  const [, params] = useRoute("/products/category/:categoryId");
  const categoryId = params?.categoryId ? parseInt(params.categoryId) : undefined;
  
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [sortOption, setSortOption] = useState("newest");
  const [selectedCategories, setSelectedCategories] = useState<number[]>(
    categoryId ? [categoryId] : []
  );
  
  // Fetch products
  const { data: products, isLoading: isProductsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { category: categoryId }],
    queryFn: async () => {
      let url = "/api/products";
      if (categoryId) {
        url += `?category=${categoryId}`;
      }
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch products");
      return res.json();
    },
  });
  
  // Fetch categories
  const { data: categories, isLoading: isCategoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });
  
  // Update selected categories when categoryId in URL changes
  useEffect(() => {
    if (categoryId) {
      setSelectedCategories([categoryId]);
    }
  }, [categoryId]);
  
  // Filter and sort products
  const filteredProducts = products
    ? products.filter(product => {
        // Filter by search query
        const matchesSearch = searchQuery === "" || 
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.description.toLowerCase().includes(searchQuery.toLowerCase());
          
        // Filter by price range
        const price = product.discountPrice || product.price;
        const matchesPrice = price >= priceRange[0] && price <= priceRange[1];
        
        // Filter by selected categories
        const matchesCategory = selectedCategories.length === 0 || 
          selectedCategories.includes(product.categoryId || 0);
          
        return matchesSearch && matchesPrice && matchesCategory;
      })
    : [];
    
  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortOption) {
      case "newest":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case "price-low-high":
        return (a.discountPrice || a.price) - (b.discountPrice || b.price);
      case "price-high-low":
        return (b.discountPrice || b.price) - (a.discountPrice || a.price);
      case "name-a-z":
        return a.name.localeCompare(b.name);
      case "name-z-a":
        return b.name.localeCompare(a.name);
      default:
        return 0;
    }
  });

  // Handle category checkbox change
  const handleCategoryChange = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedCategories(prev => [...prev, id]);
    } else {
      setSelectedCategories(prev => prev.filter(catId => catId !== id));
    }
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">
        {categoryId && categories?.find(c => c.id === categoryId)?.name 
          ? categories?.find(c => c.id === categoryId)?.name 
          : "All Products"}
      </h1>
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters sidebar */}
        <div className="w-full md:w-1/4 bg-white p-6 rounded-lg shadow-sm">
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4">Search</h3>
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4">Categories</h3>
            {isCategoriesLoading ? (
              <div className="space-y-2">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {categories?.map((category) => (
                  <div key={category.id} className="flex items-center">
                    <Checkbox
                      id={`category-${category.id}`}
                      checked={selectedCategories.includes(category.id)}
                      onCheckedChange={(checked) => 
                        handleCategoryChange(category.id, checked === true)
                      }
                    />
                    <Label 
                      htmlFor={`category-${category.id}`}
                      className="ml-2 cursor-pointer"
                    >
                      {category.name}
                    </Label>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4">Price Range</h3>
            <div className="px-2">
              <Slider
                defaultValue={[0, 500]}
                min={0}
                max={1000}
                step={10}
                value={priceRange}
                onValueChange={setPriceRange}
              />
              <div className="flex justify-between mt-2 text-sm text-gray-600">
                <span>${priceRange[0]}</span>
                <span>${priceRange[1]}</span>
              </div>
            </div>
          </div>
          
          <Button 
            className="w-full"
            variant="outline"
            onClick={() => {
              setSearchQuery("");
              setPriceRange([0, 500]);
              setSelectedCategories(categoryId ? [categoryId] : []);
            }}
          >
            Reset Filters
          </Button>
        </div>
        
        {/* Products area */}
        <div className="w-full md:w-3/4">
          <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="text-sm text-gray-600">
              {isProductsLoading ? (
                <Skeleton className="h-6 w-32" />
              ) : (
                `Showing ${sortedProducts.length} products`
              )}
            </div>
            
            <Select value={sortOption} onValueChange={setSortOption}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price-low-high">Price: Low to High</SelectItem>
                <SelectItem value="price-high-low">Price: High to Low</SelectItem>
                <SelectItem value="name-a-z">Name: A to Z</SelectItem>
                <SelectItem value="name-z-a">Name: Z to A</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {isProductsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg p-4">
                  <Skeleton className="w-full h-48 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3 mb-4" />
                  <Skeleton className="h-6 w-24" />
                </div>
              ))}
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="bg-white p-8 rounded-lg text-center">
              <h3 className="text-xl font-semibold mb-2">No products found</h3>
              <p className="text-gray-600">Try adjusting your filters or search query.</p>
            </div>
          ) : (
            <ProductGrid products={sortedProducts} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;
