import { TERRAIN, TILE } from './config.js';

export class Grid {
    constructor(width, height, tiles = null) {
        this.width = width;
        this.height = height;
        this.tiles = tiles || this.createEmptyTiles();
    }

    createEmptyTiles() {
        const tiles = [];
        for (let y = 0; y < this.height; y++) {
            tiles[y] = [];
            for (let x = 0; x < this.width; x++) {
                tiles[y][x] = { type: 'plain' };
            }
        }
        return tiles;
    }

    inBounds(x, y) {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }

    tileAt(x, y) {
        if (!this.inBounds(x, y)) return null;
        return this.tiles[y][x];
    }

    setTile(x, y, terrainType) {
        if (!this.inBounds(x, y)) return;
        this.tiles[y][x] = { type: terrainType };
    }

    moveCost(unit, fromX, fromY, toX, toY) {
        const tile = this.tileAt(toX, toY);
        if (!tile) return 999;
        const def = TERRAIN[tile.type];
        if (!def || !def.passable) return 999;
        return def.moveCost;
    }

    neighbors(x, y) {
        const result = [];
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dx, dy] of dirs) {
            const nx = x + dx, ny = y + dy;
            if (this.inBounds(nx, ny)) {
                result.push([nx, ny]);
            }
        }
        return result;
    }

    bfsReachable(startX, starty, movePoints) {
        const visited = new Set();
        const result = [];
        const queue = [[startX, starty, 0]];
        const key = (x, y) => `${x},${y}`;
        
        while (queue.length > 0) {
            const [x, y, cost] = queue.shift();
            if (visited.has(key(x, y))) continue;
            visited.add(key(x, y));
            
            if (cost <= movePoints) {
                result.push([x, y]);
            }
            
            if (cost >= movePoints) continue;
            
            for (const [nx, ny] of this.neighbors(x, y)) {
                if (!visited.has(key(nx, ny))) {
                    const nextCost = cost + this.moveCost(null, x, y, nx, ny);
                    if (nextCost <= movePoints) {
                        queue.push([nx, ny, nextCost]);
                    }
                }
            }
        }
        return result;
    }

    lineClear(fromX, fromY, toX, toY) {
        const dx = Math.sign(toX - fromX);
        const dy = Math.sign(toY - fromY);
        let x = fromX + dx, y = fromY + dy;
        
        while (x !== toX || y !== toY) {
            const tile = this.tileAt(x, y);
            if (tile && TERRAIN[tile.type]?.name === 'rock') return false;
            if (tile && TERRAIN[tile.type]?.name === 'fire') return false;
            if (x !== toX) x += dx;
            if (y !== toY) y += dy;
        }
        
        const endTile = this.tileAt(toX, toY);
        return !(endTile && TERRAIN[endTile.type]?.name === 'rock');
    }

    clone() {
        const newTiles = [];
        for (let y = 0; y < this.height; y++) {
            newTiles[y] = [];
            for (let x = 0; x < this.width; x++) {
                newTiles[y][x] = { ...this.tiles[y][x] };
            }
        }
        return new Grid(this.width, this.height, newTiles);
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
            
            for (const [nx, ny] of this.neighbors(x, y)) {
                const tile = this.tileAt(nx, ny);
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