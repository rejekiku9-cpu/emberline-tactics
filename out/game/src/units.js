import { UNIT_TYPES } from './config.js';

let nextUnitId = 0;

export class Unit {
    constructor(type, team, x, y) {
        const def = UNIT_TYPES[type];
        if (!def) throw new Error(`Unknown unit type: ${type}`);
        
        this.id = `u${nextUnitId++}`;
        this.type = type;
        this.team = team || def.team;
        this.x = x;
        this.y = y;
        this.hp = def.hp;
        this.maxHp = def.hp;
        this.mp = def.mp;
        this.maxMp = def.mp;
        this.hasActed = false;
        this.initiative = def.initiative;
        this.baseDamage = def.dmg;
        this.range = def.range;
        this.splash = def.splash || false;
        this.needsLOS = def.needsLOS || false;
        this.name = def.name || type.charAt(0).toUpperCase() + type.slice(1);
        this.shape = def.shape;
    }

    static createFromDefinition(def) {
        const unit = new Unit(def.type, def.team || UNIT_TYPES[def.type].team, def.x, def.y);
        return unit;
    }

    canMove() {
        return this.mp > 0 && !this.hasActed;
    }

    canAct() {
        return !this.hasActed;
    }

    isAlive() {
        return this.hp > 0;
    }

    distanceTo(x, y) {
        return Math.abs(this.x - x) + Math.abs(this.y - y);
    }

    resetForRound() {
        this.mp = this.maxMp;
        this.hasActed = false;
    }

    takeDamage(amount) {
        this.hp = Math.max(0, this.hp - amount);
    }

    heal(amount) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    copy() {
        const copy = new Unit(this.type, this.team, this.x, this.y);
        copy.hp = this.hp;
        copy.maxHp = this.maxHp;
        copy.mp = this.mp;
        copy.maxMp = this.maxMp;
        copy.hasActed = this.hasActed;
        copy.id = this.id;
        return copy;
    }

    getDefense() {
        return 0;
    }

    getDamage() {
        if (Array.isArray(this.baseDamage)) {
            return Math.floor(Math.random() * (this.baseDamage[1] - this.baseDamage[0] + 1)) + this.baseDamage[0];
        }
        return this.baseDamage;
    }
}