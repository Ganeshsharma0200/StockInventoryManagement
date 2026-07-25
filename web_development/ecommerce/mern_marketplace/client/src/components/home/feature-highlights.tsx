import { Truck, RefreshCw, Lock } from "lucide-react";

const FeatureHighlights = () => {
  return (
    <section className="py-12 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0 bg-primary-100 p-3 rounded-full">
              <Truck className="text-primary-600 text-xl" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Free Shipping</h3>
              <p className="text-gray-600 text-sm">Free shipping on all orders over $50</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0 bg-primary-100 p-3 rounded-full">
              <RefreshCw className="text-primary-600 text-xl" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Easy Returns</h3>
              <p className="text-gray-600 text-sm">30-day return policy for all items</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0 bg-primary-100 p-3 rounded-full">
              <Lock className="text-primary-600 text-xl" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Secure Payments</h3>
              <p className="text-gray-600 text-sm">Encrypted and secure checkout</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeatureHighlights;
