import { useCart, CartItem } from "@/lib/cart-context";
import { Link } from "wouter";
import { X, Minus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Price } from "@/components/ui/price";
import { useAuth } from "@/hooks/use-auth";

const CartItemComponent = ({ item, updateQuantity, removeFromCart }: {
  item: CartItem;
  updateQuantity: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
}) => {
  const price = item.product.discountPrice || item.product.price;
  
  return (
    <div className="flex items-center py-4 border-b">
      <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded overflow-hidden">
        <img 
          src={item.product.imageUrl} 
          alt={item.product.name} 
          className="w-full h-full object-cover"
        />
      </div>
      <div className="ml-4 flex-grow">
        <h3 className="font-medium text-sm">{item.product.name}</h3>
        <p className="text-gray-500 text-sm">{item.quantity} unit(s)</p>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center border rounded">
            <button 
              onClick={() => updateQuantity(item.product.id, Math.max(1, item.quantity - 1))}
              className="px-2 py-1 text-gray-600 hover:text-gray-800 disabled:opacity-50"
              disabled={item.quantity <= 1}
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="px-2 py-1 text-sm">{item.quantity}</span>
            <button 
              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
              className="px-2 py-1 text-gray-600 hover:text-gray-800 disabled:opacity-50"
              disabled={item.quantity >= item.product.stock}
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <Price amount={price * item.quantity} className="font-bold text-sm" />
        </div>
      </div>
      <button 
        onClick={() => removeFromCart(item.product.id)}
        className="ml-4 text-gray-400 hover:text-red-500"
        aria-label="Remove from cart"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
};

const CartSidebar = () => {
  const { items, isOpen, closeCart, updateQuantity, removeFromCart, totalAmount } = useCart();
  const { user } = useAuth();
  
  return (
    <Sheet open={isOpen} onOpenChange={closeCart}>
      <SheetContent className="sm:max-w-md w-full">
        <SheetHeader>
          <SheetTitle className="text-xl">Your Cart ({items.length})</SheetTitle>
          <button 
            onClick={closeCart}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </SheetHeader>
        
        <div className="flex flex-col h-[calc(100vh-10rem)]">
          {/* Cart items */}
          <div className="flex-grow overflow-y-auto py-4 px-1 -mx-1">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <h3 className="font-medium mb-1">Your cart is empty</h3>
                <p className="text-gray-500 text-sm mb-4">
                  Looks like you haven't added any products to your cart yet.
                </p>
                <Button asChild>
                  <Link href="/products" onClick={closeCart}>Start Shopping</Link>
                </Button>
              </div>
            ) : (
              items.map(item => (
                <CartItemComponent 
                  key={item.product.id} 
                  item={item} 
                  updateQuantity={updateQuantity} 
                  removeFromCart={removeFromCart} 
                />
              ))
            )}
          </div>
          
          {/* Cart totals and actions */}
          {items.length > 0 && (
            <div className="border-t py-4">
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <Price amount={totalAmount} className="font-medium" />
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">Free</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg pt-2">
                  <span className="font-semibold">Total</span>
                  <Price amount={totalAmount} className="font-bold" />
                </div>
              </div>
              
              <div className="space-y-3">
                <Button asChild className="w-full" onClick={closeCart}>
                  <Link href={user ? "/checkout" : "/auth"}>
                    Proceed to Checkout
                  </Link>
                </Button>
                <Button variant="outline" className="w-full" onClick={closeCart}>
                  <Link href="/cart">View Cart</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default CartSidebar;
