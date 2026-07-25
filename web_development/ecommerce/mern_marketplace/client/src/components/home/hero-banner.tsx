import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const HeroBanner = () => {
  return (
    <section className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white">
      <div className="container mx-auto px-4 py-10 md:py-20">
        <div className="flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-6 md:mb-0">
            <h1 className="text-3xl md:text-5xl font-bold leading-tight mb-4">
              Summer Collection <br/>Up to <span className="text-secondary-400">50% Off</span>
            </h1>
            <p className="text-lg md:text-xl mb-6 text-primary-100">
              Discover the latest trends and must-have items for this season.
            </p>
            <div className="flex space-x-4">
              <Button asChild className="text-primary-600 hover:bg-gradient-to-r hover:from-purple-400 hover:to-pink-500 hover:text-white transition-all duration-300">
                <Link href="/products">Shop Now</Link>
              </Button>
              <Button asChild variant="outline" className="bg-transparent border border-white text-white ">
                <Link href="/products?featured=true">Explore Collection</Link>
              </Button>
            </div>
          </div>
          <div className="md:w-1/2">
            <img 
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
              alt="Summer collection featuring a woman with shopping bags" 
              className="rounded-lg shadow-xl" 
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
