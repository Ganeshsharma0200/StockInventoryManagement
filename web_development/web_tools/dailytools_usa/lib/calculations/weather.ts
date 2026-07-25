export function recommendClothing(input: {
  high: number;
  low: number;
  rainChance: number;
  windMph: number;
  humidity: number;
}) {
  const average = (input.high + input.low) / 2;
  let top = "T-shirt or light long-sleeve top";
  let outer = "No outer layer needed";
  let bottom = "Comfortable pants or shorts";
  let shoes = "Comfortable walking shoes";
  const accessories = [];
  if (average < 20) {
    top = "Thermal base layer and sweater";
    outer = "Heavy winter coat";
    bottom = "Warm insulated pants";
    shoes = "Insulated boots";
    accessories.push("Gloves", "Warm hat");
  } else if (average < 40) {
    top = "Sweater or warm long-sleeve shirt";
    outer = "Winter coat";
    bottom = "Warm pants";
  } else if (average < 55) {
    top = "Long-sleeve shirt or sweatshirt";
    outer = "Medium jacket";
  } else if (average < 65) {
    outer = "Light jacket or sweater";
  } else if (average >= 85) {
    top = "Loose lightweight shirt";
    bottom = "Breathable shorts or light pants";
    accessories.push("Water bottle", "Sunscreen");
  }
  if (input.rainChance >= 35) accessories.push("Umbrella or rain jacket");
  if (input.windMph >= 20) accessories.push("Wind-resistant outer layer");
  if (input.humidity >= 75 && average >= 75) accessories.push("Breathable fabrics");
  if (input.high - input.low >= 20) accessories.push("Extra layer for temperature swings");
  return {
    top,
    outer,
    bottom,
    shoes,
    accessories,
    summary: average >= 85 ? "Hot day. Prioritize hydration and sun protection." : input.rainChance >= 35 ? "Plan for rain and keep layers practical." : "A straightforward outfit should work for the forecast you entered.",
  };
}
