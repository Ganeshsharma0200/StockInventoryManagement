import { useState } from "react";
import { Link } from "wouter";
import { useCart } from "@/lib/cart-context";
import { Trash2, Minus, Plus, ArrowLeft, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Price } from "@/components/ui/price";
import { useAuth } from "@/hooks/use-auth";

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, totalAmount } = useCart();
  const { user } = useAuth();
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Your Shopping Cart</h1>
      
      {items.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Looks like you haven't added any products to your cart yet.</p>
          <Button asChild>
            <Link href="/products">Start Shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart items */}
          <div className="lg:w-2/3">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-gray-50 font-medium text-gray-700">
                <div className="col-span-6">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-center">Total</div>
              </div>
              
              {items.map((item) => {
                const price = item.product.discountPrice || item.product.price;
                const itemTotal = price * item.quantity;
                
                return (
                  <div key={item.product.id} className="p-4 md:p-6 border-b border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                      {/* Product info */}
                      <div className="col-span-1 md:col-span-6 flex items-center">
                        <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded overflow-hidden">
                          <img 
                            src={item.product.imageUrl} 
                            alt={item.product.name} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="ml-4">
                          <h3 className="font-medium">
                            <Link href={`/products/${item.product.id}`} className="hover:text-primary">
                              {item.product.name}
                            </Link>
                          </h3>
                          <button 
                            onClick={() => removeFromCart(item.product.id)}
                            className="flex items-center text-sm text-red-500 hover:text-red-600 mt-2"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Remove
                          </button>
                        </div>
                      </div>
                      
                      {/* Price */}
                      <div className="col-span-1 md:col-span-2 text-left md:text-center">
                        <div className="md:hidden text-sm text-gray-500 mb-1">Price:</div>
                        <div className="font-medium">
                          <Price amount={price} />
                        </div>
                      </div>
                      
                      {/* Quantity */}
                      <div className="col-span-1 md:col-span-2 text-left md:text-center">
                        <div className="md:hidden text-sm text-gray-500 mb-1">Quantity:</div>
                        <div className="inline-flex items-center border rounded">
                          <button 
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="px-2 py-1 text-gray-600 hover:text-gray-800"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="px-4 py-1 text-center min-w-[40px]">
                            {item.quantity}
                          </span>
                          <button 
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="px-2 py-1 text-gray-600 hover:text-gray-800"
                            disabled={item.quantity >= item.product.stock}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      {/* Total */}
                      <div className="col-span-1 md:col-span-2 text-left md:text-center">
                        <div className="md:hidden text-sm text-gray-500 mb-1">Total:</div>
                        <div className="font-bold">
                          <Price amount={itemTotal} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              <div className="p-4 bg-gray-50">
                <Button variant="outline" asChild className="text-sm">
                  <Link href="/products">
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Continue Shopping
                  </Link>
                </Button>
              </div>
            </div>
          </div>
          
          {/* Cart summary */}
          <div className="lg:w-1/3">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold mb-4">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <Price amount={totalAmount} className="font-medium" />
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">Free</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">Total</span>
                  <Price amount={totalAmount} className="font-bold" />
                </div>
              </div>
              
              <Button 
                className="w-full mb-4"
                size="lg"
                asChild
              >
                <Link href={user ? "/checkout" : "/auth"}>
                  Proceed to Checkout
                </Link>
              </Button>
              
              <div className="text-sm text-gray-500 text-center">
                <p>We accept:</p>
                <div className="flex justify-center space-x-2 mt-2">
                  <div className="w-10 h-6 bg-gray-200 rounded flex items-center justify-center text-xs font-medium">Visa</div>
                  <div className="w-10 h-6 bg-gray-200 rounded flex items-center justify-center text-xs font-medium">MC</div>
                  <div className="w-10 h-6 bg-gray-200 rounded flex items-center justify-center text-xs font-medium">Amex</div>
                  <div className="w-10 h-6 bg-gray-200 rounded flex items-center justify-center text-xs font-medium">PayPal</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
