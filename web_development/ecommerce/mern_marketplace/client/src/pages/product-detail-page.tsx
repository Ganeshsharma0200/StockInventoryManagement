import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/lib/cart-context";
import { Product, Review } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Star, StarHalf, Minus, Plus, Heart, ShoppingCart } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import ProductGrid from "@/components/products/product-grid";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Price } from "@/components/ui/price";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

const reviewSchema = z.object({
  rating: z.string().min(1, "Please select a rating"),
  comment: z.string().min(1, "Comment is required").max(500, "Comment must be less than 500 characters"),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

export default function ProductDetailPage() {
  const [, params] = useRoute("/products/:productId");
  const productId = parseInt(params?.productId || "0");
  const [quantity, setQuantity] = useState(1);
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { toast } = useToast();
  
  const { 
    data: product, 
    isLoading: isProductLoading,
    error: productError
  } = useQuery<Product>({
    queryKey: [`/api/products/${productId}`],
    enabled: !isNaN(productId) && productId > 0,
  });
  
  const {
    data: reviews,
    isLoading: isReviewsLoading,
  } = useQuery<Review[]>({
    queryKey: [`/api/products/${productId}/reviews`],
    enabled: !isNaN(productId) && productId > 0,
  });
  
  const {
    data: relatedProducts,
    isLoading: isRelatedLoading,
  } = useQuery<Product[]>({
    queryKey: ["/api/products", { category: product?.categoryId }],
    queryFn: async () => {
      if (!product?.categoryId) return [];
      const res = await fetch(`/api/products?category=${product.categoryId}`);
      if (!res.ok) throw new Error("Failed to fetch related products");
      const data = await res.json();
      return data.filter((p: Product) => p.id !== product.id).slice(0, 4);
    },
    enabled: !!product?.categoryId,
  });
  
  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: "",
      comment: "",
    },
  });
  
  const reviewMutation = useMutation({
    mutationFn: async (data: ReviewFormValues) => {
      const reviewData = {
        productId,
        rating: parseInt(data.rating),
        comment: data.comment,
      };
      return apiRequest("POST", `/api/products/${productId}/reviews`, reviewData);
    },
    onSuccess: () => {
      toast({
        title: "Review submitted",
        description: "Thank you for your feedback!",
      });
      form.reset();
      queryClient.invalidateQueries({ queryKey: [`/api/products/${productId}/reviews`] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to submit review",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const onReviewSubmit = (data: ReviewFormValues) => {
    reviewMutation.mutate(data);
  };
  
  // Calculate average rating
  const averageRating = reviews?.length 
    ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
    : 0;
  
  const incrementQuantity = () => {
    if (product && quantity < product.stock) {
      setQuantity(quantity + 1);
    } else {
      toast({
        title: "Maximum stock reached",
        description: "You cannot add more of this item.",
        variant: "destructive",
      });
    }
  };
  
  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };
  
  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
    }
  };
  
  if (productError) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
        <p className="text-gray-600 mb-8">The product you are looking for might have been removed or doesn't exist.</p>
        <Button asChild>
          <a href="/products">Continue Shopping</a>
        </Button>
      </div>
    );
  }
  
  if (isProductLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="md:w-1/2">
            <Skeleton className="w-full aspect-square rounded-lg" />
          </div>
          <div className="md:w-1/2">
            <Skeleton className="h-10 w-3/4 mb-4" />
            <Skeleton className="h-6 w-1/4 mb-6" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4 mb-8" />
            <Skeleton className="h-12 w-full mb-4" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }
  
  if (!product) {
    return null;
  }
  
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Product details */}
      <div className="flex flex-col md:flex-row gap-8 mb-16">
        {/* Product image */}
        <div className="md:w-1/2">
          <div className="bg-white rounded-lg overflow-hidden">
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="w-full object-cover"
            />
          </div>
        </div>
        
        {/* Product info */}
        <div className="md:w-1/2">
          {/* Category */}
          <div className="text-sm text-gray-500 mb-2">
            {product.categoryId && (
              <a href={`/products/category/${product.categoryId}`} className="hover:text-primary">
                {/* Show category name if available */}
                Category
              </a>
            )}
          </div>
          
          {/* Product name */}
          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
          
          {/* Price */}
          <div className="mb-6">
            <Price 
              amount={product.price} 
              discountAmount={product.discountPrice} 
              className="text-xl font-bold text-gray-900"
            />
          </div>
          
          {/* Ratings */}
          <div className="flex items-center mb-6">
            <div className="flex text-secondary-500">
              {[1, 2, 3, 4, 5].map((star) => {
                if (star <= Math.floor(averageRating)) {
                  return <Star key={star} className="w-4 h-4 fill-current" />;
                } else if (star - 0.5 <= averageRating) {
                  return <StarHalf key={star} className="w-4 h-4 fill-current" />;
                } else {
                  return <Star key={star} className="w-4 h-4 text-gray-300" />;
                }
              })}
            </div>
            <span className="text-sm text-gray-500 ml-2">
              {reviews?.length ? `(${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'})` : '(No reviews yet)'}
            </span>
          </div>
          
          {/* Description */}
          <p className="text-gray-700 mb-8">{product.description}</p>
          
          {/* Stock availability */}
          <div className="mb-6">
            {product.stock > 0 ? (
              <div className="text-sm text-green-600">
                <span className="font-medium">In Stock</span>
                {product.stock < 10 && (
                  <span className="ml-2">(Only {product.stock} left)</span>
                )}
              </div>
            ) : (
              <div className="text-sm text-red-600 font-medium">Out of Stock</div>
            )}
          </div>
          
          {/* Quantity selector */}
          {product.stock > 0 && (
            <div className="flex items-center mb-6">
              <span className="mr-4 font-medium">Quantity</span>
              <div className="flex items-center border rounded">
                <button 
                  onClick={decrementQuantity}
                  className="px-3 py-1 text-gray-600 hover:text-gray-800"
                  disabled={quantity <= 1}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 py-1">{quantity}</span>
                <button 
                  onClick={incrementQuantity}
                  className="px-3 py-1 text-gray-600 hover:text-gray-800"
                  disabled={quantity >= product.stock}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
          
          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button 
              onClick={handleAddToCart} 
              className="flex-1"
              disabled={product.stock === 0}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              Add to Cart
            </Button>
            <Button variant="outline" className="flex-1">
              <Heart className="mr-2 h-4 w-4" />
              Add to Wishlist
            </Button>
          </div>
        </div>
      </div>
      
      {/* Tabs for description, reviews, etc. */}
      <Tabs defaultValue="description" className="mb-16">
        <TabsList className="grid w-full grid-cols-2 md:w-auto md:grid-cols-3 mb-8">
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="reviews">
            Reviews {reviews?.length ? `(${reviews.length})` : ''}
          </TabsTrigger>
          <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
        </TabsList>
        
        <TabsContent value="description" className="p-6 bg-white rounded-lg">
          <h3 className="font-bold text-xl mb-4">Product Description</h3>
          <p className="text-gray-700">{product.description}</p>
        </TabsContent>
        
        <TabsContent value="reviews" className="p-6 bg-white rounded-lg">
          <div className="mb-8">
            <h3 className="font-bold text-xl mb-4">Customer Reviews</h3>
            
            {/* Review summary */}
            <div className="flex flex-col md:flex-row gap-8 mb-8">
              <div className="flex flex-col items-center justify-center">
                <div className="text-5xl font-bold mb-2">
                  {averageRating ? averageRating.toFixed(1) : "0.0"}
                </div>
                <div className="flex text-secondary-500 mb-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    if (star <= Math.floor(averageRating)) {
                      return <Star key={star} className="w-4 h-4 fill-current" />;
                    } else if (star - 0.5 <= averageRating) {
                      return <StarHalf key={star} className="w-4 h-4 fill-current" />;
                    } else {
                      return <Star key={star} className="w-4 h-4 text-gray-300" />;
                    }
                  })}
                </div>
                <div className="text-sm text-gray-500">
                  {reviews?.length ? `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}` : 'No reviews yet'}
                </div>
              </div>
              
              <div className="flex-1">
                {/* Rating breakdown would go here */}
                <div className="text-sm text-gray-600 mb-4">
                  Be the first to leave a review and help others with their purchase decision.
                </div>
                {user ? (
                  <form onSubmit={form.handleSubmit(onReviewSubmit)} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="rating">Rating</Label>
                      <Select 
                        {...form.register("rating")}
                        onValueChange={(value) => form.setValue("rating", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a rating" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="5">5 Stars - Excellent</SelectItem>
                          <SelectItem value="4">4 Stars - Very Good</SelectItem>
                          <SelectItem value="3">3 Stars - Good</SelectItem>
                          <SelectItem value="2">2 Stars - Fair</SelectItem>
                          <SelectItem value="1">1 Star - Poor</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.rating && (
                        <p className="text-sm text-destructive">{form.formState.errors.rating.message}</p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="comment">Your Review</Label>
                      <Textarea 
                        id="comment"
                        placeholder="Share your thoughts about this product..." 
                        {...form.register("comment")}
                      />
                      {form.formState.errors.comment && (
                        <p className="text-sm text-destructive">{form.formState.errors.comment.message}</p>
                      )}
                    </div>
                    
                    <Button 
                      type="submit"
                      disabled={reviewMutation.isPending}
                    >
                      {reviewMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Submit Review
                    </Button>
                  </form>
                ) : (
                  <Button asChild>
                    <a href="/auth">Login to Leave a Review</a>
                  </Button>
                )}
              </div>
            </div>
            
            {/* Reviews list */}
            <div className="space-y-6">
              {isReviewsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                      <CardContent className="p-4">
                        <div className="flex justify-between mb-2">
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="h-4 w-20" />
                        </div>
                        <Skeleton className="h-4 w-full mb-2" />
                        <Skeleton className="h-4 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : reviews && reviews.length > 0 ? (
                reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between mb-2">
                        <div className="font-medium">User #{review.userId}</div>
                        <div className="flex text-secondary-500">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`} 
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-700">{review.comment}</p>
                      <div className="text-xs text-gray-500 mt-2">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No reviews yet. Be the first to leave a review!
                </div>
              )}
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="shipping" className="p-6 bg-white rounded-lg">
          <h3 className="font-bold text-xl mb-4">Shipping & Returns</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Shipping Policy</h4>
              <p className="text-gray-700">
                We offer free shipping on all orders above a minimum purchase. Standard shipping typically takes 3-5 business days.
                Express shipping options are available at checkout.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Return Policy</h4>
              <p className="text-gray-700">
                If you're not completely satisfied with your purchase, you can return it within 30 days for a full refund.
                Items must be unused and in their original packaging.
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Related products */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold mb-8">You May Also Like</h2>
        
        {isRelatedLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg p-4">
                <Skeleton className="w-full h-48 mb-4" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-2/3 mb-4" />
                <Skeleton className="h-6 w-24" />
              </div>
            ))}
          </div>
        ) : relatedProducts && relatedProducts.length > 0 ? (
          <ProductGrid products={relatedProducts} />
        ) : (
          <div className="text-center py-8 text-gray-500">
            No related products found.
          </div>
        )}
      </div>
    </div>
  );
}
