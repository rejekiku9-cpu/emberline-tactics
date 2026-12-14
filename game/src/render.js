import { TILE, PALETTE } from './config.js';

export class Render {
    constructor(canvas, game) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.game = game;
        this.scale = TILE;
        this.viewportX = 0;
        this.viewportY = 0;
        this.resize();
    }

    resize() {
        this.canvas.width = this.canvas.clientWidth;
        this.canvas.height = this.canvas.clientHeight;
    }

    clear() {
        this.ctx.fillStyle = PALETTE.dark;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    render(game) {
        const grid = game.grid;
        this.clear();
        
        const offsetX = (this.canvas.width - grid.width * TILE) / 2;
        const offsetY = (this.canvas.height - grid.height * TILE) / 2;
        
        for (let y = 0; y < grid.height; y++) {
            for (let x = 0; x < grid.width; x++) {
                this.drawTile(x, y, offsetX, offsetY);
            }
        }
        
        for (const unit of game.units) {
            this.drawUnit(unit);
        }
        
        for (const vent of game.vents) {
            this.drawVent(vent);
        }
        
        const currentUnit = game.getCurrentUnit();
        const renderUnit = game.selectedUnit || (currentUnit && currentUnit.team === 'player' ? currentUnit : null);
        if (renderUnit) {
            this.drawReachableTiles(renderUnit);
        }
        
        if (game.hoverTile && game.selectedUnit && game.attackingMode) {
            this.drawHoverTile(game.hoverTile.x, game.hoverTile.y);
        }
        
        if (game.attackingMode) {
            this.drawAttackRange();
        }
    }

    drawTile(x, y, ox, oy) {
        const px = ox + x * TILE;
        const py = oy + y * TILE;
        const tile = this.game.grid.tileAt(x, y);
        const ctx = this.ctx;
        
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        
        if (tile?.type === 'forest') {
            ctx.fillStyle = PALETTE.forest;
            ctx.fillRect(px, py, TILE, TILE);
            ctx.strokeStyle = '#1a3a1a';
            ctx.beginPath();
            ctx.moveTo(px + TILE * 0.25, py + TILE);
            ctx.lineTo(px + TILE * 0.5, py + TILE * 0.7);
            ctx.lineTo(px + TILE * 0.75, py + TILE);
            ctx.closePath();
            ctx.fillStyle = PALETTE.forestTree;
            ctx.fill();
            ctx.stroke();
        } else if (tile?.type === 'rock') {
            ctx.fillStyle = PALETTE.rock;
            ctx.beginPath();
            ctx.arc(px + TILE * 0.5, py + TILE * 0.5, TILE * 0.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        } else if (tile?.type === 'fire') {
            ctx.fillStyle = PALETTE.fire;
            ctx.fillRect(px, py, TILE, TILE);
            const flicker = Math.sin(Date.now() / 100) * 0.1 + 0.9;
            ctx.fillStyle = `hsl(${Math.random() * 60}, 100%, ${50 + flicker * 20}%)`;
            ctx.fillRect(px, py, TILE, TILE);
            ctx.strokeRect(px, py, TILE, TILE);
        } else if (tile?.type === 'emberVent') {
            ctx.fillStyle = PALETTE.emberVent;
            ctx.fillRect(px, py, TILE, TILE);
            ctx.strokeStyle = PALETTE.emberGlow;
            ctx.strokeRect(px, py, TILE, TILE);
        } else {
            ctx.fillStyle = PALETTE.plain;
            ctx.fillRect(px, py, TILE, TILE);
            ctx.strokeRect(px, py, TILE, TILE);
        }
    }

    drawUnit(unit) {
        const ox = (this.canvas.width - this.game.grid.width * TILE) / 2;
        const oy = (this.canvas.height - this.game.grid.height * TILE) / 2;
        const px = ox + unit.x * TILE + TILE / 2;
        const py = oy + unit.y * TILE + TILE / 2;
        const ctx = this.ctx;
        
        this.drawHPBar(unit, ox, oy, ctx);
        this.drawUnitName(unit, ox, oy, ctx);
        
        const color = unit.team === 'player' ? PALETTE.player : PALETTE.foe;
        ctx.fillStyle = color;
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 1;
        
        if (unit.shape === 'vanguard') {
            ctx.beginPath();
            ctx.moveTo(px, py - TILE * 0.35);
            ctx.lineTo(px - TILE * 0.35, py - TILE * 0.1);
            ctx.lineTo(px - TILE * 0.25, py + TILE * 0.3);
            ctx.lineTo(px - TILE * 0.4, py + TILE * 0.5);
            ctx.lineTo(px, py + TILE * 0.6);
            ctx.lineTo(px + TILE * 0.4, py + TILE * 0.5);
            ctx.lineTo(px + TILE * 0.25, py + TILE * 0.3);
            ctx.lineTo(px + TILE * 0.35, py - TILE * 0.1);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(px, py - TILE * 0.35);
            ctx.lineTo(px - TILE * 0.05, py - TILE * 0.35);
            ctx.lineTo(px + TILE * 0.05, py - TILE * 0.35);
            ctx.closePath();
            ctx.moveTo(px, py - TILE * 0.35);
            ctx.lineTo(px - TILE * 0.15, py - TILE * 0.1);
            ctx.lineTo(px, py + TILE * 0.05);
            ctx.closePath();
            ctx.moveTo(px, py - TILE * 0.35);
            ctx.lineTo(px + TILE * 0.15, py - TILE * 0.1);
            ctx.lineTo(px, py + TILE * 0.05);
            ctx.closePath();
        } else if (unit.shape === 'skirmisher') {
            ctx.beginPath();
            ctx.moveTo(px, py - TILE * 0.35);
            ctx.quadraticCurveTo(px - TILE * 0.3, py + TILE * 0.4, px + TILE * 0.3, py + TILE * 0.4);
            ctx.lineTo(px + TILE * 0.15, py + TILE * 0.55);
            ctx.lineTo(px - TILE * 0.15, py + TILE * 0.55);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(px, py - TILE * 0.35);
            ctx.lineTo(px - TILE * 0.25, py);
            ctx.lineTo(px - TILE * 0.45, py + TILE * 0.15);
            ctx.lineTo(px, py + TILE * 0.3);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();
        } else if (unit.shape === 'pyromancer') {
            ctx.beginPath();
            ctx.moveTo(px, py - TILE * 0.35);
            ctx.lineTo(px - TILE * 0.25, py - TILE * 0.1);
            ctx.lineTo(px - TILE * 0.45, py + TILE * 0.15);
            ctx.lineTo(px - TILE * 0.3, py + TILE * 0.45);
            ctx.lineTo(px, py + TILE * 0.55);
            ctx.lineTo(px + TILE * 0.3, py + TILE * 0.45);
            ctx.lineTo(px + TILE * 0.45, py + TILE * 0.15);
            ctx.lineTo(px + TILE * 0.25, py - TILE * 0.1);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(px + TILE * 0.35, py - TILE * 0.25, TILE * 0.08, 0, Math.PI * 2);
            ctx.fillStyle = PALETTE.fire;
            ctx.fill();
        } else if (unit.shape === 'brute') {
            ctx.beginPath();
            ctx.moveTo(px, py - TILE * 0.25);
            ctx.lineTo(px - TILE * 0.38, py - TILE * 0.25);
            ctx.lineTo(px - TILE * 0.3, py + TILE * 0.5);
            ctx.lineTo(px - TILE * 0.45, py + TILE * 0.6);
            ctx.lineTo(px - TILE * 0.38, py + TILE * 0.7);
            ctx.lineTo(px, py + TILE * 0.75);
            ctx.lineTo(px + TILE * 0.38, py + TILE * 0.7);
            ctx.lineTo(px + TILE * 0.45, py + TILE * 0.6);
            ctx.lineTo(px + TILE * 0.3, py + TILE * 0.5);
            ctx.lineTo(px + TILE * 0.38, py - TILE * 0.25);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.moveTo(px, py - TILE * 0.35);
            ctx.lineTo(px - TILE * 0.3, py + TILE * 0.3);
            ctx.lineTo(px - TILE * 0.15, py + TILE * 0.25);
            ctx.lineTo(px - TILE * 0.15, py + TILE * 0.35);
            ctx.lineTo(px + TILE * 0.15, py + TILE * 0.35);
            ctx.lineTo(px + TILE * 0.3, py + TILE * 0.3);
            ctx.lineTo(px, py - TILE * 0.35);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.fillStyle = '#fff';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(unit.hp, px, py + TILE * 0.2);
        
        if (unit === this.game.getCurrentUnit()) {
            ctx.strokeStyle = PALETTE.selected;
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.strokeRect(px - TILE * 0.4, py - TILE * 0.4, TILE * 0.8, TILE * 0.8);
            ctx.setLineDash([]);
        }
    }

    drawUnitName(unit, ox, oy, ctx) {
        const nameY = oy + unit.y * TILE - 8;
        ctx.fillStyle = '#fff';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(unit.name, ox + unit.x * TILE + TILE / 2, nameY);
    }

    drawHPBar(unit, ox, oy, ctx) {
        const barWidth = TILE;
        const barHeight = 6;
        const y = oy + unit.y * TILE + TILE - 8;
        const hpRatio = unit.hp / unit.maxHp;
        
        ctx.fillStyle = '#444';
        ctx.fillRect(ox + unit.x * TILE + 2, y, barWidth - 4, barHeight);
        
        ctx.fillStyle = unit.team === 'player' ? '#4a90e2' : '#d04040';
        ctx.fillRect(ox + unit.x * TILE + 2, y, (barWidth - 4) * hpRatio, barHeight);
    }

    drawHoverTile(x, y) {
        const ox = (this.canvas.width - this.game.grid.width * TILE) / 2;
        const oy = (this.canvas.height - this.game.grid.height * TILE) / 2;
        const ctx = this.ctx;
        
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#fff';
        ctx.fillRect(ox + x * TILE, oy + y * TILE, TILE, TILE);
        ctx.restore();
    }

    drawVent(vent) {
        const ox = (this.canvas.width - this.game.grid.width * TILE) / 2;
        const oy = (this.canvas.height - this.game.grid.height * TILE) / 2;
        const px = ox + vent.x * TILE + TILE / 2;
        const py = oy + vent.y * TILE + TILE / 2;
        const ctx = this.ctx;
        
        ctx.fillStyle = PALETTE.emberVent;
        ctx.beginPath();
        ctx.arc(px, py, TILE * 0.2, 0, Math.PI * 2);
        ctx.fill();
        
        if (vent.cooldown > 0 && !vent.erupted) {
            ctx.fillStyle = PALETTE.emberGlow;
            ctx.font = '12px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(vent.cooldown, px, py);
        }
    }

    drawReachableTiles(unit) {
        if (!unit || !unit.canMove()) return;
        
        const reachable = this.game.grid.bfsReachable(unit.x, unit.y, unit.mp);
        const ctx = this.ctx;
        
        const ox = (this.canvas.width - this.game.grid.width * TILE) / 2;
        const oy = (this.canvas.height - this.game.grid.height * TILE) / 2;
        
        for (const [x, y] of reachable) {
            ctx.globalAlpha = 0.15;
            ctx.fillStyle = '#fff';
            ctx.fillRect(ox + x * TILE, oy + y * TILE, TILE, TILE);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = '#ccc';
            ctx.lineWidth = 0.5;
            ctx.strokeRect(ox + x * TILE + 0.5, oy + y * TILE + 0.5, TILE - 1, TILE - 1);
        }
    }

    drawAttackRange() {
        const unit = this.game.selectedUnit;
        if (!unit) return;
        
        const ctx = this.ctx;
        ctx.fillStyle = PALETTE.attackRange;
        
        const ox = (this.canvas.width - this.game.grid.width * TILE) / 2;
        const oy = (this.canvas.height - this.game.grid.height * TILE) / 2;
        
        for (let dy = -unit.range; dy <= unit.range; dy++) {
            for (let dx = -unit.range; dx <= unit.range; dx++) {
                if (Math.abs(dx) + Math.abs(dy) > unit.range) continue;
                const t = this.game.getUnitAt(unit.x + dx, unit.y + dy);
                if (t && t.team !== unit.team) {
                    ctx.globalAlpha = 0.4;
                    ctx.beginPath();
                    ctx.arc(ox + (unit.x + dx) * TILE + TILE / 2, oy + (unit.y + dy) * TILE + TILE / 2, TILE / 2, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 1;
                }
            }
        }
    }

    drawTitle() {
        const ctx = this.ctx;
        ctx.fillStyle = PALETTE.dark;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.fillStyle = '#fff';
        ctx.font = '48px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Emberline Tactics', this.canvas.width / 2, this.canvas.height / 2);
        ctx.font = '24px monospace';
        ctx.fillText('Press Enter / Click to start', this.canvas.width / 2, this.canvas.height / 2 + 50);
    }

    drawWin(text) {
        const ctx = this.ctx;
        ctx.fillStyle = PALETTE.dark;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.fillStyle = '#4a90e2';
        ctx.font = '64px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(text, this.canvas.width / 2, this.canvas.height / 2);
        ctx.font = '24px monospace';
        ctx.fillText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 50);
    }

    drawLose(text) {
        const ctx = this.ctx;
        ctx.fillStyle = PALETTE.dark;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.fillStyle = '#d04040';
        ctx.font = '64px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(text, this.canvas.width / 2, this.canvas.height / 2);
        ctx.font = '24px monospace';
        ctx.fillText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 50);
    }
}