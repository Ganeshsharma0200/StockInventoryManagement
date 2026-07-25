import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const PromoBanner = () => {
  return (
    <section className="py-12 bg-white">
      <div className="container mx-auto px-4">
        <div className="bg-gradient-to-br from-yellow-400 via-red-500 to-pink-500 rounded-xl overflow-hidden">
          <div className="flex flex-col md:flex-row">
            <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
              <div className="text-white">
                <h2 className="text-2xl md:text-4xl font-bold mb-4">
                  Special Offer for New Customers!
                </h2>
                <p className="text-secondary-100 text-lg mb-6">
                  Sign up today and get 15% off your first order. Use code WELCOME15 at checkout.
                </p>
                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                  <Button asChild className="bg-white text-secondary-600 hover:bg-gray-100">
                    <Link href="/products">Shop Now</Link>
                  </Button>
                  <Button asChild variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-secondary-600">
                    <Link href="/auth">Sign Up</Link>
                  </Button>
                </div>
              </div>
            </div>
            <div className="md:w-1/2">
              <img 
                src="https://images.unsplash.com/photo-1607083206968-13611e3d76db?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Special offer promotion with gift boxes" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
