import { roundCurrency } from "@/lib/utils/format";

export function calculateGasCost(input: {
  miles: number;
  mpg: number;
  pricePerGallon: number;
  travelers: number;
}) {
  const gallons = input.miles / input.mpg;
  const totalCost = gallons * input.pricePerGallon;
  return {
    gallons: Math.round(gallons * 100) / 100,
    totalCost: roundCurrency(totalCost),
    costPerTraveler: roundCurrency(totalCost / input.travelers),
  };
}
