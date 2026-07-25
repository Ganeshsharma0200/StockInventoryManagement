const numberFields = {
  hero: [],
  weapon: ['maxLevel'],
  passive: ['maxLevel'],
  enemy: ['speed', 'health', 'damage', 'radius'],
  boss: ['speed', 'health', 'damage', 'radius'],
  event: ['duration'],
  achievement: ['target'],
};

const requiredFields = {
  hero: ['schema', 'id', 'name', 'description', 'startingWeapon', 'trait', 'unlock'],
  weapon: ['schema', 'id', 'name', 'description', 'maxLevel', 'base', 'upgrades'],
  passive: ['schema', 'id', 'name', 'description', 'maxLevel', 'modifiers'],
  enemy: ['schema', 'id', 'name', 'speed', 'health', 'damage', 'radius'],
  boss: ['schema', 'id', 'name', 'speed', 'health', 'damage', 'radius'],
  event: ['schema', 'id', 'name', 'duration', 'effect'],
  achievement: ['schema', 'id', 'name', 'description', 'target'],
};

export function validateContentItem(type, item) {
  const errors = [];
  const required = requiredFields[type] || [];

  for (const field of required) {
    if (!(field in item)) errors.push(`Missing "${field}".`);
  }

  for (const field of numberFields[type] || []) {
    if (field in item && typeof item[field] !== 'number') {
      errors.push(`"${field}" must be a number.`);
    }
  }

  if (item.id && !/^[a-zA-Z0-9_-]+$/.test(item.id)) {
    errors.push('"id" may only contain letters, numbers, underscores, and hyphens.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export const ContentTypes = Object.freeze([
  'heroes',
  'weapons',
  'passives',
  'enemies',
  'bosses',
  'events',
  'achievements',
]);
