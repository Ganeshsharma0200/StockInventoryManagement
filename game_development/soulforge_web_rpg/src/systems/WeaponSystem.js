import { createWeapon } from '../data/Weapons.js';

export class WeaponSystem {
  constructor(projectiles, startingWeapon = 'emberShard') {
    this.projectiles = projectiles;
    this.weapons = [];
    this.startingWeapon = startingWeapon;
    this.addWeapon(startingWeapon);
  }

  update(deltaTime, context) {
    context.projectiles = this.projectiles;
    for (const weapon of this.weapons) {
      weapon.update(deltaTime, context);
    }
  }

  addWeapon(id) {
    if (this.getWeapon(id) || this.weapons.length >= 6) {
      return false;
    }

    this.weapons.push(createWeapon(id));
    return true;
  }

  getWeapon(id) {
    return this.weapons.find((weapon) => weapon.id === id);
  }

  getOrbitPositions(player) {
    return this.weapons.flatMap((weapon) => weapon.getOrbitPositions(player));
  }

  replaceWeapon(baseId, evolvedId) {
    const index = this.weapons.findIndex((weapon) => weapon.id === baseId);
    if (index < 0 || this.getWeapon(evolvedId)) {
      return false;
    }

    this.weapons[index] = this.weapons[index].evolveTo(evolvedId);
    return true;
  }

  reset(projectiles, startingWeapon = this.startingWeapon) {
    this.projectiles = projectiles;
    this.weapons = [];
    this.startingWeapon = startingWeapon;
    this.addWeapon(startingWeapon);
  }
}
