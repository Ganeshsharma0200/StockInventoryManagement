import { Catalog, MonetizationRules, RevenueModel } from './Catalog.js';

export class MonetizationManager {
  constructor() {
    this.catalog = Catalog;
    this.rules = MonetizationRules;
    this.revenueModel = RevenueModel;
  }

  async requestRewardedAd(_placement) {
    return { available: false, granted: false, reason: 'No ad SDK integrated.' };
  }

  canSell(itemType) {
    return !this.rules.prohibited.includes(itemType);
  }
}
