export const MonetizationRules = Object.freeze({
  prohibited: ['power purchases', 'xp purchases', 'stat purchases', 'paid revive advantages'],
  allowed: ['cosmetics', 'hero skins', 'UI themes', 'companion pets', 'expansion packs', 'mobile rewarded ads'],
});

export const Catalog = Object.freeze({
  cosmetics: [
    { id: 'bluefire-projectiles', name: 'Bluefire Weapon FX', priceUsd: 2.99, type: 'weapon-skin' },
    { id: 'brass-ui-theme', name: 'Brass Reliquary UI Theme', priceUsd: 1.99, type: 'ui-theme' },
    { id: 'candle-wisp-pet', name: 'Candle Wisp Companion', priceUsd: 3.99, type: 'companion' },
  ],
  heroSkins: [
    { id: 'kael-emberplate', hero: 'kael', name: 'Emberplate Kael', priceUsd: 3.99 },
    { id: 'nyra-starcloak', hero: 'nyra', name: 'Starcloak Nyra', priceUsd: 3.99 },
  ],
  expansions: [
    { id: 'voidscar-expansion', name: 'Void Scar Expansion', priceUsd: 7.99, includes: ['biome', 'bosses', 'weapons', 'cosmetics'] },
  ],
  rewardedAds: [
    { id: 'bonus-kilnmarks', platform: 'mobile', reward: { coins: 25 }, cooldownMinutes: 30 },
  ],
});

export const RevenueModel = Object.freeze({
  pricingStrategy: 'Low-friction cosmetic pricing with larger paid expansions; no power sales.',
  retentionStrategy: 'Daily challenges, seasonal cosmetics, hero unlock goals, and prestige records.',
  projectionNotes: 'Prototype assumptions: 2-5% cosmetic conversion on web/mobile, higher DLC conversion on Steam if wishlists and demo retention are strong.',
});
