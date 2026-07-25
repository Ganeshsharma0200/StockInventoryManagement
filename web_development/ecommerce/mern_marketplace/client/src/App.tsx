// Core routing library
import { Switch, Route } from "wouter";
// Provider for TanStack Query (data fetching and caching)
import { QueryClientProvider } from "@tanstack/react-query";
// Provider for theme management (light/dark mode)
import { ThemeProvider } from "next-themes";
// Provider for UI tooltips (likely from shadcn/ui)
import { TooltipProvider } from "@/components/ui/tooltip";
// Component to display toast notifications
import { Toaster } from "@/components/ui/toaster";
// Provider for authentication state management
import { AuthProvider } from "./hooks/use-auth";
// Provider for shopping cart state management
import { CartProvider } from "./lib/cart-context";
// Instance of the QueryClient for data fetching
import { queryClient } from "./lib/queryClient";

// Import Page Components
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home-page";
import AuthPage from "@/pages/auth-page";
import ProductsPage from "@/pages/products-page";
import ProductDetailPage from "@/pages/product-detail-page";
import CartPage from "@/pages/cart-page";
import CheckoutPage from "@/pages/checkout-page";
import ProfilePage from "@/pages/profile-page";
import AdminDashboard from "@/pages/admin/admin-dashboard";
import AdminProducts from "@/pages/admin/admin-products";
import AdminOrders from "@/pages/admin/admin-orders";
// Import Layout Components
import Header from "./components/layout/header";
import Footer from "./components/layout/footer";
import CartSidebar from "./components/layout/cart-sidebar";

// Component defining the application's routes using wouter
function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/products" component={ProductsPage} />
      <Route path="/products/category/:categoryId" component={ProductsPage} />
      <Route path="/products/:productId" component={ProductDetailPage} />
      <Route path="/cart" component={CartPage} />
      <Route path="/checkout" component={CheckoutPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/products" component={AdminProducts} />
      <Route path="/admin/orders" component={AdminOrders} />
      <Route component={NotFound} />
      {/* Fallback route for any unmatched paths */}
      <Route component={NotFound} />
    </Switch>
  );
}

// Component structuring the main application layout
function AppContent() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Main container ensuring footer sticks to bottom */}
      {/* Application Header */}
      <Header />
      {/* Main content area that grows to fill available space */}
      <main className="flex-grow">
        {/* Renders the active route's component */}
        <Router />
      </main>
      {/* Application Footer */}
      <Footer />
      {/* Sidebar for the shopping cart, likely slides in/out */}
      <CartSidebar />
    </div>
  );
}

// Root application component - sets up all context providers
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* Provides TanStack Query client to the entire app */}
      {/* Provides authentication context */}
      <AuthProvider>
        {/* Provides shopping cart context */}
        <CartProvider>
          {/* Provides theme context (light/dark mode) */}
          <ThemeProvider attribute="class" defaultTheme="light">
            {/* Provides tooltip context */}
            <TooltipProvider>
              {/* Renders the main application structure */}
              <AppContent />
              {/* Renders the toaster for notifications */}
              <Toaster />
            </TooltipProvider>
          </ThemeProvider>
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
