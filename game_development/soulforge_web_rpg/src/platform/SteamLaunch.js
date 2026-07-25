export const SteamAchievementMapping = Object.freeze({
  firstSteps: 'ACH_FIRST_STEPS',
  soulCollector: 'ACH_LUMEN_COLLECTOR',
  relicHunter: 'ACH_CASKET_HUNTER',
  titanSlayer: 'ACH_GOLIATH_BREAKER',
  endlessWanderer: 'ACH_ENDLESS_WANDERER',
  evolutionMaster: 'ACH_REKINDLING_MASTER',
  wealthOfAges: 'ACH_WEALTH_OF_AGES',
  lastSpark: 'ACH_LAST_SPARK',
  masterForgemind: 'ACH_MASTER_OATH_KILN',
});

export const SteamCloudMapping = Object.freeze({
  saveFile: 'soulforge-last-ember-save.json',
  localStorageKey: 'soulforge-last-ember-save-v1',
  conflictPolicy: 'Prefer newest save timestamp, keep backup of overwritten save.',
});

export const SteamDeckChecklist = Object.freeze([
  'Controller navigation for all menus.',
  'Readable text at 1280x800.',
  '16:10 safe layout check.',
  '60 FPS performance target on Deck.',
  'Cloud save enabled before release.',
  'No required keyboard input during gameplay.',
]);

export const ControllerSupportPlan = Object.freeze({
  movement: 'Left stick / D-pad',
  confirm: 'A / Cross',
  back: 'B / Circle',
  pause: 'Menu',
  futureActiveSkill: 'Right trigger',
});

export const SteamStorePlan = Object.freeze({
  shortDescription: 'Protect the Last Ember, forge living weapons, and survive an endless dark-fantasy horde.',
  capsuleArt: ['Header 460x215', 'Small Capsule 231x87', 'Main Capsule 616x353', 'Vertical Capsule 374x448'],
  screenshots: ['World exploration', 'Level-up choices', 'Boss fight', 'Weapon rekindling', 'Profile progression'],
  trailer: ['5s hook', '10s combat escalation', '10s boss/chest/evolution', '8s progression/menu', '3s wishlist callout'],
  wishlistStrategy: 'Launch demo during Steam festival window, push creator keys, update every 2-3 weeks.',
  influencerOutreach: 'Target bullet-heaven, roguelite, and dark-fantasy channels with short GIF-ready pitch.',
  communityRoadmap: ['Demo balance update', 'Hero expansion', 'Biome expansion', 'Steam achievements/cloud', 'Early Access launch'],
});
