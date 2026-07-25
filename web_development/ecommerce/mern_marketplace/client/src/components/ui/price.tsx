import { useAuth } from "@/hooks/use-auth";
import { formatPrice } from "@/lib/currency-utils";
import { cn } from "@/lib/utils";

interface PriceProps {
  amount: number;
  discountAmount?: number | null;
  className?: string;
  showCode?: boolean;
  maximumFractionDigits?: number;
  inline?: boolean;
}

/**
 * Price component that displays the price in the user's local currency
 * Handles both regular prices and discount prices
 */
export function Price({
  amount,
  discountAmount,
  className,
  showCode = false,
  maximumFractionDigits = 2,
  inline = false,
}: PriceProps) {
  const { user } = useAuth();
  const userCountry = user?.country;
  
  // Format the main price
  const formattedPrice = formatPrice(amount, userCountry, {
    showCode,
    maximumFractionDigits,
  });
  
  // If there's a discount price, format it as well
  const formattedDiscountPrice = discountAmount
    ? formatPrice(discountAmount, userCountry, {
        showCode,
        maximumFractionDigits,
      })
    : null;
  
  // If there's a discount, show both prices
  if (formattedDiscountPrice) {
    return inline ? (
      <span className={className}>
        <span className="font-medium text-primary">{formattedDiscountPrice}</span>
        {" "}
        <s className="text-sm text-gray-500">{formattedPrice}</s>
      </span>
    ) : (
      <div className={cn("flex items-center gap-2", className)}>
        <span className="font-medium text-primary">{formattedDiscountPrice}</span>
        <s className="text-sm text-gray-500">{formattedPrice}</s>
      </div>
    );
  }
  
  // Otherwise, just show the regular price
  return <span className={className}>{formattedPrice}</span>;
}