import { Product } from "@shared/schema";
import { Link } from "wouter";
import { Heart, Plus, Star, StarHalf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart-context";
import { Badge } from "@/components/ui/badge";
import { Price } from "@/components/ui/price";
import { 
  Card, 
  CardContent, 
  CardFooter,
} from "@/components/ui/card";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth"; // Corrected import path
import { useToast } from "@/hooks/use-toast"; // Corrected import path

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();
  const { user } = useAuth(); // Added user from auth context
  const { toast } = useToast(); // Added toast
  const [isHovered, setIsHovered] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false); // Added wishlist state
  
  // Calculate discount percentage if discountPrice exists
  const discountPercentage = product.discountPrice 
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) 
    : null;
  
  // Show a default rating for demo purposes; in a real app we would fetch this data
  const rating = 4.5;
  const reviewCount = 42;

  const handleWishlistToggle = () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to add items to your wishlist.",
        variant: "destructive",
      });
      return;
    }
    setIsInWishlist(!isInWishlist);
    if (!isInWishlist) {
      toast({
        title: "Added to Wishlist",
        description: `${product.name} has been added to your wishlist.`,
      });
    } else {
      toast({
        title: "Removed from Wishlist",
        description: `${product.name} has been removed from your wishlist.`,
      });
    }
    // Here you would typically make an API call to update the wishlist on the server
  };
  
  return (
    <Card 
      className="overflow-hidden h-full product-card group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative">
        <Link href={`/products/${product.id}`}>
          <div className="aspect-square overflow-hidden">
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        </Link>
        <div className="absolute top-2 right-2">
          <Button 
            size="icon" 
            variant="secondary" 
            className={`rounded-full w-8 h-8 bg-white border shadow-sm transition ${isInWishlist ? 'text-primary' : 'text-gray-400 hover:text-primary'}`}
            onClick={handleWishlistToggle} // Added onClick handler
          >
            <Heart className={`h-4 w-4 ${isInWishlist ? 'fill-primary' : ''}`} />
          </Button>
        </div>
        
        {/* Product badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discountPercentage && (
            <Badge variant="destructive" className="text-xs font-bold">
              -{discountPercentage}%
            </Badge>
          )}
          {product.isNew && (
            <Badge variant="default" className="text-xs font-bold bg-primary">
              New
            </Badge>
          )}
          {product.isBestseller && !product.isNew && !discountPercentage && (
            <Badge variant="default" className="text-xs font-bold bg-red-500">
              Hot
            </Badge>
          )}
        </div>
        
        {/* Quick view overlay */}
        <div 
          className={`absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center opacity-0 transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : ''
          }`}
        >
          <Button asChild className="bg-white text-gray-800 hover:bg-primary hover:text-white transition">
            <Link href={`/products/${product.id}`}>
              Quick View
            </Link>
          </Button>
        </div>
      </div>
      
      <CardContent className="p-4">
        <div className="text-xs text-gray-500 mb-1">
          {product.categoryId ? 'Category' : 'Uncategorized'}
        </div>
        <Link href={`/products/${product.id}`} className="block mb-1">
          <h3 className="font-medium text-gray-900 hover:text-primary transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        
        <div className="flex items-center mb-2">
          <div className="flex text-secondary-500">
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <Star className="w-4 h-4 fill-current" />
            <StarHalf className="w-4 h-4 fill-current" />
          </div>
          <span className="text-xs text-gray-500 ml-1">({reviewCount})</span>
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-0 flex items-center justify-between">
        <div>
          <Price 
            amount={product.price} 
            discountAmount={product.discountPrice} 
            className="text-lg font-bold text-gray-900"
          />
        </div>
        <Button 
          variant="default" 
          size="icon" 
          className="rounded-full w-8 h-8 text-white" 
          onClick={() => addToCart(product, 1)}
          disabled={product.stock <= 0}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;
