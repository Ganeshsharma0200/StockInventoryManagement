import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Price } from '@/components/ui/price';
import { Loader2 } from 'lucide-react';

// Initialize Stripe outside component to avoid recreating on every render
let stripePromise: ReturnType<typeof loadStripe> | null = null;

const getStripe = () => {
  if (!stripePromise && import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
    stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);
  }
  return stripePromise;
};

// Stripe Payment Form
const PaymentForm = ({ 
  onSuccess,
  processing,
  setProcessing,
  amount
}: { 
  onSuccess: () => void; 
  processing: boolean;
  setProcessing: (status: boolean) => void;
  amount: React.ReactNode;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      // Stripe hasn't loaded yet
      return;
    }

    setProcessing(true);

    // Confirm payment
    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/order-confirmation`,
      },
      redirect: 'if_required',
    });

    setProcessing(false);

    if (error) {
      // Show error to customer
      toast({
        title: "Payment failed",
        description: error.message || "An error occurred during payment processing",
        variant: "destructive",
      });
    } else {
      // Payment succeeded
      toast({
        title: "Payment successful",
        description: "Thank you for your order!",
      });
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        disabled={!stripe || processing} 
        className="w-full" 
        type="submit"
      >
        {processing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>Pay {amount} Now</>
        )}
      </Button>
    </form>
  );
};

// Stripe payment wrapper component
export const StripePayment = ({ 
  amount, 
  onSuccess 
}: { 
  amount: number;
  onSuccess: () => void;
}) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const stripe = getStripe();

  useEffect(() => {
    const fetchPaymentIntent = async () => {
      try {
        if (!amount || amount <= 0) {
          setError("Invalid payment amount");
          return;
        }

        const response = await apiRequest("POST", "/api/create-payment-intent", { amount });
        const data = await response.json();

        if (data.clientSecret) {
          setClientSecret(data.clientSecret);
        } else if (data.message) {
          setError(data.message);
          toast({
            title: "Payment setup error",
            description: data.message,
            variant: "destructive",
          });
        }
      } catch (error: any) {
        setError(error.message || "Failed to initialize payment");
        toast({
          title: "Payment setup error",
          description: error.message || "Failed to initialize payment",
          variant: "destructive",
        });
      }
    };

    fetchPaymentIntent();
  }, [amount, toast]);

  // Format amount for display
  const formattedAmount = <Price amount={amount} inline />;

  if (error) {
    return (
      <div className="p-4 rounded-md bg-destructive/10 text-destructive">
        <h3 className="font-medium mb-2">Error initializing payment</h3>
        <p>{error}</p>
        <p className="mt-4 text-sm">
          Please check that Stripe is properly configured or try again later.
        </p>
      </div>
    );
  }

  if (!clientSecret || !stripe) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mt-4">
      <Elements stripe={stripe} options={{ clientSecret }}>
        <PaymentForm 
          onSuccess={onSuccess} 
          processing={processing}
          setProcessing={setProcessing}
          amount={formattedAmount}
        />
      </Elements>
    </div>
  );
};