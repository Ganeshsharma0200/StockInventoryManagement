import { Category } from "@shared/schema";
import { Link } from "wouter";
import { 
  Laptop, 
  ShoppingBag, 
  Home, 
  Footprints
} from "lucide-react";

interface FeaturedCategoriesProps {
  categories: Category[];
}

const getCategoryIcon = (name: string) => {
  const lowerCaseName = name.toLowerCase();
  
  if (lowerCaseName.includes('electronic')) {
    return <Laptop className="text-2xl" />;
  } else if (lowerCaseName.includes('fashion')) {
    return <ShoppingBag className="text-2xl" />;
  } else if (lowerCaseName.includes('home')) {
    return <Home className="text-2xl" />;
  } else if (lowerCaseName.includes('shoe')) {
    return <Footprints className="text-2xl" />;
  }
  
  // Fallback icon
  return <ShoppingBag className="text-2xl" />;
};

const getCategoryColor = (index: number) => {
  switch (index) {
    case 0:
      return "bg-blue-500"; // Changed from primary
    case 1:
      return "bg-pink-500"; // Changed from secondary
    case 2:
      return "bg-green-500";
    case 3:
      return "bg-purple-500"; // Added case for purple
    default:
      // Default or fallback color if needed
      return "bg-gray-500"; 
  }
};

const FeaturedCategories = ({ categories }: FeaturedCategoriesProps) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
      {categories.map((category, index) => (
        <Link key={category.id} href={`/products/category/${category.id}`} className="group">
          <div className="bg-gray-100 rounded-lg p-6 text-center transition duration-300 hover:shadow-md">
            <div className={`w-16 h-16 mx-auto ${getCategoryColor(index)} rounded-full flex items-center justify-center mb-4`}>
              {getCategoryIcon(category.name)}
            </div>
            <h3 className="font-semibold group-hover:text-primary-600">{category.name}</h3>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default FeaturedCategories;
