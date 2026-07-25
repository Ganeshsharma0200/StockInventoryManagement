import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/lib/cart-context";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Price } from "@/components/ui/price";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { LoaderCircle, CreditCard, CheckCircle } from "lucide-react";
import { StripePayment } from "@/components/checkout/stripe-payment";

// Define checkout form schema
const checkoutSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email"),
  phone: z.string().min(1, "Phone number is required"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipCode: z.string().min(1, "ZIP code is required"),
  country: z.string().min(1, "Country is required"),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const CheckoutPage = () => {
  const [activeTab, setActiveTab] = useState("shipping");
  const [orderCompleted, setOrderCompleted] = useState(false);
  const { user } = useAuth();
  const { items, totalAmount, clearCart } = useCart();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  
  // Initialize form with user data if available
  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: "",
      address: user?.address || "",
      city: user?.city || "",
      state: user?.state || "",
      zipCode: user?.zipCode || "",
      country: user?.country || "",
    },
  });
  
  const orderMutation = useMutation({
    mutationFn: async (formData: CheckoutFormValues) => {
      // Create order items from cart
      const orderItems = items.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));
      
      // Create order data
      const orderData = {
        shippingAddress: formData.address,
        shippingCity: formData.city,
        shippingState: formData.state,
        shippingZipCode: formData.zipCode,
        shippingCountry: formData.country,
      };
      
      const response = await apiRequest("POST", "/api/orders", { 
        orderData,
        orderItems,
      });
      
      return response.json();
    },
    onSuccess: () => {
      setOrderCompleted(true);
      clearCart();
    },
    onError: (error: Error) => {
      toast({
        title: "Error placing order",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  const handleNextStep = () => {
    if (activeTab === "shipping") {
      form.trigger(["firstName", "lastName", "email", "phone", "address", "city", "state", "zipCode", "country"]);
      
      const hasErrors = !!form.formState.errors.firstName || 
                       !!form.formState.errors.lastName ||
                       !!form.formState.errors.email ||
                       !!form.formState.errors.phone ||
                       !!form.formState.errors.address ||
                       !!form.formState.errors.city ||
                       !!form.formState.errors.state ||
                       !!form.formState.errors.zipCode ||
                       !!form.formState.errors.country;
      
      if (!hasErrors) {
        setActiveTab("payment");
      }
    }
  };
  
  const onSubmit = (data: CheckoutFormValues) => {
    if (items.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Please add items to your cart before checkout",
        variant: "destructive",
      });
      return;
    }
    
    orderMutation.mutate(data);
  };
  
  // Handle what happens after order completion
  const handleContinueShopping = () => {
    navigate("/");
  };
  
  if (items.length === 0 && !orderCompleted) {
    navigate("/cart");
    return null;
  }
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>
      
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-2/3">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="shipping">Shipping</TabsTrigger>
              <TabsTrigger value="payment" disabled={!form.formState.isValid}>Payment</TabsTrigger>
            </TabsList>
            
            <TabsContent value="shipping">
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Information</CardTitle>
                  <CardDescription>
                    Enter your shipping details where you would like to receive your order.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="firstName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="lastName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Last Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Doe" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input placeholder="john@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone</FormLabel>
                              <FormControl>
                                <Input placeholder="+1 (555) 123-4567" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Address</FormLabel>
                            <FormControl>
                              <Input placeholder="123 Main St" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <FormField
                          control={form.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem className="col-span-2">
                              <FormLabel>City</FormLabel>
                              <FormControl>
                                <Input placeholder="New York" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="state"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>State</FormLabel>
                              <FormControl>
                                <Input placeholder="NY" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="zipCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>ZIP Code</FormLabel>
                              <FormControl>
                                <Input placeholder="10001" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      
                      <FormField
                        control={form.control}
                        name="country"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Country</FormLabel>
                            <FormControl>
                              <Input placeholder="United States" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button type="button" onClick={handleNextStep} className="w-full">
                        Continue to Payment
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="payment">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                  <CardDescription>
                    Complete your purchase by providing your payment details.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Payment options */}
                    <div className="space-y-4">
                      <div className="border rounded-lg p-4 bg-gray-50 flex items-center">
                        <input
                          type="radio"
                          id="card-payment"
                          name="payment-method"
                          className="h-4 w-4 text-primary"
                          checked
                          readOnly
                        />
                        <label htmlFor="card-payment" className="ml-2 flex items-center flex-1">
                          <CreditCard className="h-5 w-5 mr-2 text-primary" />
                          <span className="font-medium">Credit Card</span>
                        </label>
                        <div className="flex space-x-2">
                          <div className="w-10 h-6 bg-gray-200 rounded flex items-center justify-center text-xs font-medium">Visa</div>
                          <div className="w-10 h-6 bg-gray-200 rounded flex items-center justify-center text-xs font-medium">MC</div>
                          <div className="w-10 h-6 bg-gray-200 rounded flex items-center justify-center text-xs font-medium">Amex</div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Stripe Payment Integration */}
                    {import.meta.env.VITE_STRIPE_PUBLIC_KEY ? (
                      <StripePayment 
                        amount={totalAmount} 
                        onSuccess={() => form.handleSubmit(onSubmit)()} 
                      />
                    ) : (
                      <div className="space-y-6">
                        <div className="p-4 rounded-md bg-yellow-50 text-yellow-700">
                          <h3 className="font-medium mb-2">Stripe not configured</h3>
                          <p>
                            Stripe payment processing requires API keys. Please configure 
                            VITE_STRIPE_PUBLIC_KEY and STRIPE_SECRET_KEY.
                          </p>
                        </div>
                        
                        {/* Fallback payment form for demo purposes */}
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 gap-4">
                            <div>
                              <label htmlFor="card-number" className="block text-sm font-medium text-gray-700 mb-1">
                                Card Number
                              </label>
                              <Input 
                                id="card-number" 
                                placeholder="1234 5678 9012 3456" 
                                className="w-full"
                                maxLength={19}
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label htmlFor="expiry-date" className="block text-sm font-medium text-gray-700 mb-1">
                                Expiry Date
                              </label>
                              <Input 
                                id="expiry-date" 
                                placeholder="MM/YY" 
                                className="w-full"
                                maxLength={5}
                              />
                            </div>
                            <div>
                              <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
                                CVV
                              </label>
                              <Input 
                                id="cvv" 
                                placeholder="123" 
                                className="w-full"
                                maxLength={4}
                                type="password"
                              />
                            </div>
                          </div>
                          <div>
                            <label htmlFor="name-on-card" className="block text-sm font-medium text-gray-700 mb-1">
                              Name on Card
                            </label>
                            <Input 
                              id="name-on-card" 
                              placeholder="John Doe" 
                              className="w-full"
                            />
                          </div>
                        </div>
                        
                        <Button 
                          onClick={form.handleSubmit(onSubmit)} 
                          className="w-full" 
                          disabled={orderMutation.isPending}
                        >
                          {orderMutation.isPending ? (
                            <>
                              <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              Pay <Price amount={totalAmount} inline /> (Demo Mode)
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Order Summary */}
        <div className="lg:w-1/3">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item) => {
                  const price = item.product.discountPrice || item.product.price;
                  
                  return (
                    <div key={item.product.id} className="flex justify-between items-start">
                      <div className="flex items-center">
                        <div className="w-16 h-16 rounded overflow-hidden bg-gray-100 flex-shrink-0 mr-3">
                          <img 
                            src={item.product.imageUrl} 
                            alt={item.product.name} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">{item.product.name}</h4>
                          <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <div className="font-medium">
                        <Price amount={price * item.quantity} />
                      </div>
                    </div>
                  );
                })}
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">
                      <Price amount={totalAmount} />
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-medium">Free</span>
                  </div>
                  <div className="flex justify-between text-lg pt-2">
                    <span className="font-semibold">Total</span>
                    <span className="font-bold">
                      <Price amount={totalAmount} />
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Order completed dialog */}
      <AlertDialog open={orderCompleted}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex justify-center mb-4">
              <div className="rounded-full bg-green-100 p-3">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            </div>
            <AlertDialogTitle className="text-center text-2xl">
              Order Placed Successfully!
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Thank you for your purchase. Your order has been placed and is being processed. 
              You will receive an email confirmation shortly.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex flex-col">
            <AlertDialogAction onClick={handleContinueShopping} className="w-full">
              Continue Shopping
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CheckoutPage;