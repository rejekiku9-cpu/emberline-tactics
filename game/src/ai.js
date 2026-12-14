import { TERRAIN } from './config.js';

export class AI {
    constructor(game) {
        this.game = game;
    }

    getBestAction() {
        const foeUnits = this.game.units.filter(u => u.team === 'foe' && u.canAct());
        let bestAction = null;
        let bestScore = -Infinity;
        
        for (const unit of foeUnits) {
            const action = this.evaluateUnit(unit);
            if (action.score > bestScore) {
                bestScore = action.score;
                bestAction = { unit, action };
            }
        }
        
        return bestAction;
    }

    getPlanForUnit(unit) {
        const moveAction = this.findBestMove(unit);
        let move = null;
        let attackTarget = null;
        
        if (moveAction) {
            move = { type: 'move', path: moveAction.path };
        }
        
        const targets = this.game.getAttackableTargets(unit);
        let bestTarget = null;
        let bestScore = -Infinity;
        
        for (const target of targets) {
            const score = this.scoreAttack(unit, target);
            if (score > bestScore) {
                bestScore = score;
                bestTarget = target;
            }
        }
        
        if (bestTarget && bestScore > 0) {
            attackTarget = { x: bestTarget.x, y: bestTarget.y };
        }
        
        return { unit, move, attackTarget, score: bestScore };
    }

    evaluateUnit(unit) {
        const attackAction = this.findBestAttack(unit);
        const moveAction = this.findBestMove(unit);
        
        if (attackAction && attackAction.score > 20) {
            return attackAction;
        }
        if (moveAction) {
            return moveAction;
        }
        
        return { score: -100 };
    }

    findBestAttack(unit) {
        const targets = this.game.getAttackableTargets(unit);
        if (targets.length === 0) return null;
        
        let best = null;
        let bestScore = -Infinity;
        
        for (const target of targets) {
            const score = this.scoreAttack(unit, target);
            if (score > bestScore) {
                bestScore = score;
                best = { type: 'attack', x: target.x, y: target.y, score };
            }
        }
        
        return best;
    }

    scoreAttack(unit, target) {
        const forecast = this.game.forecast(unit, target.x, target.y);
        const expectedDamage = (forecast.loDmg + forecast.hiDmg) / 2;
        let score = expectedDamage * 10;
        
        const tile = this.game.grid.tileAt(target.x, target.y);
        if (tile?.type === 'fire') {
            score -= 50;
        }
        
        const lowHpPlayer = this.game.units
            .filter(u => u.team === 'player' && u.isAlive())
            .sort((a, b) => a.hp - b.hp)[0];
        
        if (lowHpPlayer) {
            const dist = unit.distanceTo(lowHpPlayer.x, lowHpPlayer.y);
            const targetDist = target.distanceTo(lowHpPlayer.x, lowHpPlayer.y);
            score += (dist - targetDist) * 3;
        }
        
        return score;
    }

    findBestMove(unit) {
        const reachable = this.game.grid.bfsReachable(unit.x, unit.y, unit.mp);
        if (reachable.length <= 1) return null;
        
        let bestPos = null;
        let bestScore = -Infinity;
        
        for (const [x, y] of reachable) {
            if (x === unit.x && y === unit.y) continue;
            const tile = this.game.grid.tileAt(x, y);
            if (tile?.type === 'fire') continue;
            
            const score = this.scorePosition(unit, x, y);
            if (score > bestScore) {
                bestScore = score;
                bestPos = [x, y];
            }
        }
        
        if (!bestPos) return null;
        
        const path = this.findPath(unit.x, unit.y, bestPos[0], bestPos[1], unit.mp);
        return { type: 'move', path, score: bestScore };
    }

    scorePosition(unit, x, y) {
        let score = 0;
        
        const tile = this.game.grid.tileAt(x, y);
        if (tile?.type === 'fire') return -100;
        
        const vents = this.game.vents.filter(v => !v.erupted && v.cooldown > 0);
        for (const vent of vents) {
            const dist = Math.abs(x - vent.x) + Math.abs(y - vent.y);
            if (dist < 2) score -= 20;
        }
        
        const playerUnits = this.game.units.filter(u => u.team === 'player' && u.isAlive());
        let nearestDist = 999;
        for (const p of playerUnits) {
            const d = Math.abs(x - p.x) + Math.abs(y - p.y);
            if (d < nearestDist) nearestDist = d;
        }
        
        score -= nearestDist * 2;
        
        return score;
    }

    findPath(startX, startY, endX, endY, maxMP) {
        const visited = new Map();
        const cameFrom = new Map();
        const queue = [[startX, startY, 0]];
        const key = (x, y) => `${x},${y}`;
        
        visited.set(key(startX, startY), 0);
        
        while (queue.length > 0) {
            const [x, y, cost] = queue.shift();
            
            if (x === endX && y === endY) {
                const path = [];
                let k = key(x, y);
                while (cameFrom.has(k)) {
                    path.unshift([parseInt(k.split(',')[0]), parseInt(k.split(',')[1])]);
                    k = cameFrom.get(k);
                }
                path.unshift([startX, startY]);
                return path;
            }
            
            const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            for (const [dx, dy] of dirs) {
                const nx = x + dx, ny = y + dy;
                if (!this.game.grid.inBounds(nx, ny)) continue;
                
                const tile = this.game.grid.tileAt(nx, ny);
                const terrain = TERRAIN[tile?.type];
                if (!terrain || !terrain.passable) continue;
                
                if (tile?.type === 'fire') continue;
                
                const moveCost = terrain.moveCost;
                const newCost = cost + moveCost;
                
                if (newCost > maxMP) continue;
                
                const k = key(nx, ny);
                if (visited.has(k) && visited.get(k) <= newCost) continue;
                
                visited.set(k, newCost);
                cameFrom.set(k, key(x, y));
                queue.push([nx, ny, newCost]);
            }
        }
        
        return null;
    }
}