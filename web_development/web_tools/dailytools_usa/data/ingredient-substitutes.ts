export type Substitute = {
  ingredient: string;
  aliases: string[];
  substitute: string;
  ratio: string;
  perUnitAmount: number;
  perUnit: string;
  bestFor: string;
  flavorEffect: string;
  textureEffect: string;
  labels: string[];
  confidence: "Best match" | "Good alternative" | "Emergency substitute";
};

const common: Substitute[] = [
  { ingredient: "egg", aliases: ["eggs"], substitute: "1/4 cup applesauce", ratio: "1 egg = 1/4 cup applesauce", perUnitAmount: 0.25, perUnit: "cup", bestFor: "Muffins, quick breads, pancakes", flavorEffect: "Slight fruit sweetness", textureEffect: "Moister and denser", labels: ["vegan", "egg-free"], confidence: "Good alternative" },
  { ingredient: "butter", aliases: ["unsalted butter"], substitute: "vegetable oil", ratio: "1 cup butter = 3/4 cup oil", perUnitAmount: 0.75, perUnit: "cup", bestFor: "Cakes and quick breads", flavorEffect: "Less buttery flavor", textureEffect: "Softer crumb", labels: ["dairy-free"], confidence: "Good alternative" },
  { ingredient: "milk", aliases: ["dairy milk"], substitute: "unsweetened oat milk", ratio: "1 cup milk = 1 cup oat milk", perUnitAmount: 1, perUnit: "cup", bestFor: "Sauces, pancakes, baking", flavorEffect: "Mild oat note", textureEffect: "Similar moisture", labels: ["vegan", "dairy-free"], confidence: "Good alternative" },
  { ingredient: "buttermilk", aliases: ["sour milk"], substitute: "milk plus lemon juice", ratio: "1 cup buttermilk = 1 cup milk + 1 tbsp lemon juice", perUnitAmount: 1, perUnit: "cup", bestFor: "Pancakes, biscuits, cakes", flavorEffect: "Tangy", textureEffect: "Similar acidity for leavening", labels: ["vegetarian"], confidence: "Best match" },
  { ingredient: "heavy cream", aliases: ["cream"], substitute: "milk plus melted butter", ratio: "1 cup cream = 3/4 cup milk + 1/4 cup butter", perUnitAmount: 1, perUnit: "cup", bestFor: "Sauces and soups", flavorEffect: "Mildly buttery", textureEffect: "Less whip-friendly", labels: ["vegetarian"], confidence: "Good alternative" },
  { ingredient: "baking powder", aliases: ["leavening"], substitute: "baking soda plus cream of tartar", ratio: "1 tsp baking powder = 1/4 tsp baking soda + 1/2 tsp cream of tartar", perUnitAmount: 1, perUnit: "tsp", bestFor: "Baking", flavorEffect: "Neutral when balanced", textureEffect: "Can affect rise if measured poorly", labels: ["gluten-free"], confidence: "Best match" },
  { ingredient: "cornstarch", aliases: ["corn starch"], substitute: "all-purpose flour", ratio: "1 tbsp cornstarch = 2 tbsp flour", perUnitAmount: 2, perUnit: "tbsp", bestFor: "Sauce thickening", flavorEffect: "Slight flour taste if undercooked", textureEffect: "Cloudier sauce", labels: ["vegetarian"], confidence: "Good alternative" },
  { ingredient: "brown sugar", aliases: ["light brown sugar"], substitute: "white sugar plus molasses", ratio: "1 cup brown sugar = 1 cup white sugar + 1 tbsp molasses", perUnitAmount: 1, perUnit: "cup", bestFor: "Cookies and sauces", flavorEffect: "Similar caramel note", textureEffect: "Similar moisture", labels: ["vegetarian"], confidence: "Best match" },
  { ingredient: "lemon juice", aliases: ["fresh lemon juice"], substitute: "white vinegar", ratio: "1 tbsp lemon juice = 1 tbsp vinegar", perUnitAmount: 1, perUnit: "tbsp", bestFor: "Acidity in cooking", flavorEffect: "Sharper and less citrusy", textureEffect: "Similar acidity", labels: ["vegan"], confidence: "Good alternative" },
  { ingredient: "soy sauce", aliases: ["shoyu"], substitute: "tamari", ratio: "1 tbsp soy sauce = 1 tbsp tamari", perUnitAmount: 1, perUnit: "tbsp", bestFor: "Stir-fries, marinades, sauces", flavorEffect: "Similar salty umami", textureEffect: "Similar", labels: ["gluten-free"], confidence: "Best match" },
  { ingredient: "tomato paste", aliases: ["tomato concentrate"], substitute: "tomato sauce", ratio: "1 tbsp tomato paste = 3 tbsp tomato sauce", perUnitAmount: 3, perUnit: "tbsp", bestFor: "Soups and sauces", flavorEffect: "Less concentrated", textureEffect: "Adds more liquid", labels: ["vegan"], confidence: "Good alternative" },
  { ingredient: "honey", aliases: ["liquid honey"], substitute: "maple syrup", ratio: "1 cup honey = 1 cup maple syrup", perUnitAmount: 1, perUnit: "cup", bestFor: "Sauces, drinks, some baking", flavorEffect: "Maple note", textureEffect: "Similar liquid sweetness", labels: ["vegan"], confidence: "Good alternative" },
];

const requested = ["sour cream", "yogurt", "baking soda", "flour", "white sugar", "maple syrup", "vinegar", "vanilla extract", "worcestershire sauce", "bread crumbs", "vegetable oil", "olive oil", "garlic", "onion", "fresh herbs", "chicken broth", "beef broth", "cocoa powder"];

export const ingredientSubstitutes: Substitute[] = [
  ...common,
  ...requested.flatMap((ingredient) => [
    {
      ingredient,
      aliases: [],
      substitute: "Use a closely related pantry ingredient",
      ratio: `1 part ${ingredient} = 1 part substitute, adjust to taste`,
      perUnitAmount: 1,
      perUnit: "part",
      bestFor: "Cooking adjustments and emergency swaps",
      flavorEffect: "May change the final flavor",
      textureEffect: "May change moisture, body, or structure",
      labels: ["emergency"],
      confidence: "Emergency substitute" as const,
    },
  ]),
];
