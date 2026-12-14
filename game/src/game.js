import { Grid } from './grid.js';
import { Unit } from './units.js';
import { TERRAIN, LEVELS, UNIT_TYPES } from './config.js';

export class Game {
    constructor() {
        this.state = 'title';
        this.round = 1;
        this.levelIndex = 0;
        this.units = [];
        this.grid = null;
        this.vents = [];
        this.initiativeOrder = [];
        this.currentUnitIndex = 0;
        this.selectedUnit = null;
        this.attackingMode = false;
        this.logMessages = [];
        this.initializeLevel(0);
    }

    initializeLevel(levelIndex) {
        const level = LEVELS[levelIndex];
        this.levelIndex = levelIndex;
        this.grid = new Grid(level.width, level.height);
        this.vents = level.vents.map(v => ({ x: v.x, y: v.y, cooldown: v.cooldown, erupted: false, fireRounds: 0 }));
        
        const ventPositions = new Set(this.vents.map(v => `${v.x},${v.y}`));
        
        for (let y = 0; y < level.height; y++) {
            for (let x = 0; x < level.width; x++) {
                const t = level.terrain[y][x];
                if (t === 2) this.grid.setTile(x, y, 'forest');
                else if (t === 3) this.grid.setTile(x, y, 'rock');
                else if (t === 4) this.grid.setTile(x, y, 'fire');
                else if (ventPositions.has(`${x},${y}`)) this.grid.setTile(x, y, 'emberVent');
            }
        }

        this.units = [];
        for (const u of level.playerUnits) {
            this.units.push(Unit.createFromDefinition(u));
        }
        for (const u of level.foeUnits) {
            this.units.push(Unit.createFromDefinition(u));
        }
        
        this.sortInitiative();
        this.currentUnitIndex = 0;
        this.resetUnits();
    }

    sortInitiative() {
        this.initiativeOrder = this.units
            .filter(u => u.isAlive())
            .sort((a, b) => {
                if (b.initiative !== a.initiative) return b.initiative - a.initiative;
                if (a.team !== b.team) return a.team === 'player' ? -1 : 1;
                return -1;
            });
    }

    resetUnits() {
        for (const unit of this.units) {
            unit.resetForRound();
        }
    }

    tickVents() {
        for (const vent of this.vents) {
            if (vent.cooldown > 0 && !vent.erupted) {
                vent.cooldown--;
                if (vent.cooldown === 0) {
                    this.grid.setTile(vent.x, vent.y, 'fire');
                    vent.erupted = true;
                    vent.fireRounds = 2;
                    this.logMessages.push(`Ember vent at (${vent.x},${vent.y}) erupts!`);
                }
            }
            if (vent.erupted) {
                vent.fireRounds--;
                const unit = this.units.find(u => u.x === vent.x && u.y === vent.y && u.isAlive());
                if (unit) {
                    unit.takeDamage(8);
                    this.logMessages.push(`${unit.name} burns for 8 damage!`);
                }
                if (vent.fireRounds <= 0) {
                    this.grid.setTile(vent.x, vent.y, 'emberVent');
                    vent.erupted = false;
                    vent.cooldown = 2;
                }
            }
        }
    }

    startRound() {
        this.round++;
        this.tickVents();
        this.resetUnits();
        this.sortInitiative();
        this.currentUnitIndex = 0;
    }

    getUnitAt(x, y) {
        return this.units.find(u => u.x === x && u.y === y && u.isAlive());
    }

    select(x, y) {
        const unit = this.getUnitAt(x, y);
        if (!unit || unit.team !== this.getCurrentTeam()) return false;
        return true;
    }

    getCurrentTeam() {
        const unit = this.getCurrentUnit();
        return unit ? unit.team : null;
    }

    getCurrentUnit() {
        if (this.currentUnitIndex >= this.initiativeOrder.length) return null;
        return this.initiativeOrder[this.currentUnitIndex];
    }

    endTurn() {
        const unit = this.getCurrentUnit();
        if (unit) unit.hasActed = true;
        this.advanceTurn();
    }

    advanceTurn() {
        this.initiativeOrder = this.initiativeOrder.filter(u => u.isAlive());
        this.currentUnitIndex++;
        if (this.currentUnitIndex >= this.initiativeOrder.length || !this.getCurrentUnit()) {
            this.startRound();
        }
    }

    move(unit, path) {
        if (!unit.canMove() || unit.x !== path[0][0] || unit.y !== path[0][1]) return false;
        const tile = this.grid.tileAt(path[path.length - 1][0], path[path.length - 1][1]);
        if (tile && TERRAIN[tile.type]?.name === 'fire') return false;
        
        const cost = path.length - 1;
        unit.mp -= cost;
        unit.x = path[path.length - 1][0];
        unit.y = path[path.length - 1][1];
        return true;
    }

    attack(attacker, targetX, targetY) {
        if (!attacker.canAct()) return false;
        
        const blocked = attacker.needsLOS && !this.grid.lineClear(attacker.x, attacker.y, targetX, targetY);
        if (blocked) {
            const tile = this.grid.tileAt(targetX, targetY);
            const terrainName = tile?.type === 'rock'? 'rock' : 'terrain';
            this.logMessages.push(`Line of fire blocked by ${terrainName}!`);
            return false;
        }
        
        const target = this.getUnitAt(targetX, targetY);
        if (!target || target.team === attacker.team) return false;
        
        const damage = this.computeDamage(attacker, target);
        target.takeDamage(damage);
        
        if (attacker.splash) {
            for (const other of this.units) {
                if (other === target || !other.isAlive()) continue;
                const dist = Math.abs(other.x - targetX) + Math.abs(other.y - targetY);
                if (dist === 1) {
                    const splashDmg = Math.floor(damage / 2);
                    other.takeDamage(splashDmg);
                    this.logMessages.push(`${other.name} takes ${splashDmg} splash damage!`);
                }
            }
        }
        
        attacker.hasActed = true;
        this.logMessages.push(`${attacker.name} attacks ${target.name} for ${damage} damage!`);
        return true;
    }

    computeDamage(attacker, target) {
        const dmg = attacker.getDamage();
        const terrainDef = this.terrainDefenseOf(target.x, target.y);
        const result = Math.max(0, dmg - terrainDef);
        return result;
    }

    terrainDefenseOf(x, y) {
        const tile = this.grid.tileAt(x, y);
        const def = TERRAIN[tile?.type];
        return def?.Defense || 0;
    }

    forecast(attacker, targetX, targetY) {
        const target = this.getUnitAt(targetX, targetY);
        if (!target || target.team === attacker.team) return null;
        
        const terrainDef = this.terrainDefenseOf(targetX, targetY);
        const baseDmg = attacker.baseDamage;
        const loDmg = Math.max(0, baseDmg[0] - terrainDef);
        const hiDmg = Math.max(0, baseDmg[1] - terrainDef);
        
        const blocked = attacker.needsLOS && !this.grid.lineClear(attacker.x, attacker.y, targetX, targetY);
        const terrainNote = terrainDef > 0 ? ` (target has +${terrainDef} defense)` : '';
        
        return { loDmg, hiDmg, terrainNote, blocked };
    }

    checkEnd() {
        const playerUnits = this.units.filter(u => u.team === 'player' && u.isAlive());
        const foeUnits = this.units.filter(u => u.team === 'foe' && u.isAlive());
        
        if (playerUnits.length === 0) {
            this.state = 'lose';
            return true;
        }
        if (foeUnits.length === 0) {
            if (this.levelIndex < LEVELS.length - 1) {
                this.initializeLevel(this.levelIndex + 1);
                this.state = 'play';
            } else {
                this.state = 'win';
            }
            return true;
        }
        return false;
    }

    getAttackableTargets(unit) {
        const targets = [];
        for (let dy = -unit.range; dy <= unit.range; dy++) {
            for (let dx = -unit.range; dx <= unit.range; dx++) {
                if (Math.abs(dx) + Math.abs(dy) > unit.range) continue;
                const t = this.getUnitAt(unit.x + dx, unit.y + dy);
                if (t && t.team !== unit.team) {
                    targets.push(t);
                }
            }
        }
        return targets;
    }

    findPath(startX, startY, endX, endY, maxMP) {
        return this.grid.findPath(startX, startY, endX, endY, maxMP);
    }
}