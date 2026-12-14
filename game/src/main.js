import { Game } from './game.js';
import { Render } from './render.js';
import { UI } from './ui.js';
import { Audio } from './audio.js';
import { AI } from './ai.js';

const canvas = document.getElementById('board');
const game = new Game();
const render = new Render(canvas, game);
const ui = new UI();
const audio = new Audio();

let foeActionQueue = [];
let foeActionTimestamp = 0;

function gameLoop(timestamp) {
    if (game.state === 'title') {
        render.resize();
        render.drawTitle();
        ui.renderCurrentUnitCard(null);
        ui.renderInitiativeTrack([], 0);
        ui.renderForecastPanel(null);
        requestAnimationFrame(gameLoop);
        return;
    }
    
    if (game.state === 'win') {
        render.resize();
        render.drawWin('Victory!');
        requestAnimationFrame(gameLoop);
        return;
    }
    
    if (game.state === 'lose') {
        render.resize();
        render.drawLose('Defeat');
        requestAnimationFrame(gameLoop);
        return;
    }
    
    if (game.state !== 'play') {
        render.resize();
        requestAnimationFrame(gameLoop);
        return;
    }
    
    render.resize();
    const unit = game.getCurrentUnit();
    
    render.render(game);
    ui.syncLog(game.logMessages);
    if (unit) {
        ui.renderCurrentUnitCard(game.selectedUnit || unit);
        ui.renderInitiativeTrack(game.initiativeOrder, game.currentUnitIndex);
    } else {
        ui.renderCurrentUnitCard(game.selectedUnit);
        ui.renderInitiativeTrack([], 0);
    }
    
    if (unit && unit.team === 'player' && !unit.hasActed) {
        requestAnimationFrame(gameLoop);
        return;
    }
    
    if (unit && unit.team === 'player' && unit.hasActed) {
        game.advanceTurn();
        requestAnimationFrame(gameLoop);
        return;
    }
    
    if (unit && unit.team === 'foe' && !unit.hasActed && foeActionQueue.length === 0) {
        const ai = new AI(game);
        const plan = ai.getPlanForUnit(unit);
        if (plan) {
            foeActionQueue.push(plan);
        } else {
            game.advanceTurn();
            requestAnimationFrame(gameLoop);
            return;
        }
    }
    
    if (foeActionQueue.length > 0) {
        if (timestamp < foeActionTimestamp) {
            requestAnimationFrame(gameLoop);
            return;
        }
        
        const plan = foeActionQueue[0];
        if (plan) {
            if (plan.move && plan.move.path) {
                game.move(plan.unit, plan.move.path);
                audio.attackSound(ui.isMuted());
                plan.move = null;
                foeActionTimestamp = timestamp + 400;
                render.render(game);
                requestAnimationFrame(gameLoop);
                return;
            }
            if (plan.attackTarget) {
                game.attack(plan.unit, plan.attackTarget.x, plan.attackTarget.y);
                audio.attackSound(ui.isMuted());
                plan.attackTarget = null;
                foeActionTimestamp = timestamp + 400;
                render.render(game);
            }
        }
        if (foeActionQueue.length === 0 || !foeActionQueue[0] || (!foeActionQueue[0].move && !foeActionQueue[0].attackTarget)) {
            game.advanceTurn();
        }
        requestAnimationFrame(gameLoop);
    }
    
    requestAnimationFrame(gameLoop);
}

canvas.addEventListener('click', (e) => {
    if (game.state === 'title') {
        game.state = 'play';
        return;
    }
    
    if (game.state !== 'play') return;
    
    const rect = canvas.getBoundingClientRect();
    const ox = (canvas.width - game.grid.width * 64) / 2;
    const oy = (canvas.height - game.grid.height * 64) / 2;
    const x = Math.floor((e.clientX - rect.left - ox) / 64);
    const y = Math.floor((e.clientY - rect.top - oy) / 64);
    
    if (!game.grid.inBounds(x, y)) return;
    
    const unit = game.getUnitAt(x, y);
    const currentUnit = game.getCurrentUnit();
    
    if (!currentUnit || currentUnit.team !== 'player' || currentUnit.hasActed) return;
    
    if (game.selectedUnit) {
        if (game.attackingMode) {
            const targets = game.getAttackableTargets(game.selectedUnit);
            const target = targets.find(t => t.x === x && t.y === y);
            if (target) {
                game.attack(game.selectedUnit, target.x, target.y);
                audio.attackSound(ui.isMuted());
            }
            game.selectedUnit = null;
            game.attackingMode = false;
        } else if (unit && unit.team === game.selectedUnit.team && unit !== game.selectedUnit) {
            game.selectedUnit = unit;
        } else {
            const targetUnit = game.getUnitAt(x, y);
            if (!targetUnit) {
                const path = game.findPath(game.selectedUnit.x, game.selectedUnit.y, x, y, game.selectedUnit.mp);
                if (path && path.length > 1) {
                    game.move(game.selectedUnit, path);
                }
            }
            game.selectedUnit = null;
        }
    } else {
        if (unit && unit.team === 'player' && !unit.hasActed) {
            game.selectedUnit = unit;
        }
    }
});

let hoverX = -1, hoverY = -1;

canvas.addEventListener('mousemove', (e) => {
    if (game.state !== 'play') {
        if (game.hoverTile) {
            game.hoverTile = null;
        }
        return;
    }
    
    const rect = canvas.getBoundingClientRect();
    const ox = (canvas.width - game.grid.width * 64) / 2;
    const oy = (canvas.height - game.grid.height * 64) / 2;
    const x = Math.floor((e.clientX - rect.left - ox) / 64);
    const y = Math.floor((e.clientY - rect.top - oy) / 64);
    
    if (!game.grid.inBounds(x, y)) {
        if (hoverX >= 0) {
            hoverX = -1; hoverY = -1;
            game.hoverTile = null;
            ui.renderForecastPanel(null);
        }
        return;
    }
    
    if (x !== hoverX || y !== hoverY) {
        hoverX = x; hoverY = y;
        game.hoverTile = { x, y };
        if (game.selectedUnit && game.attackingMode) {
            const forecast = game.forecast(game.selectedUnit, x, y);
            ui.renderForecastPanel(forecast);
        } else {
            ui.renderForecastPanel(null);
        }
    } else if (!game.selectedUnit) {
        game.hoverTile = { x, y };
        ui.renderForecastPanel(null);
    }
});

window.addEventListener('keydown', (e) => {
    if (game.state === 'title') {
        if (e.key === 'Enter') {
            game.state = 'play';
            render.resize();
        }
        return;
    }
    
    if (game.state === 'win' || game.state === 'lose') {
        if (e.key === 'r' || e.key === 'R') {
            game.initializeLevel(0);
            game.state = 'play';
            render.resize();
            ui.clearLog();
            ui.renderForecastPanel(null);
            foeActionQueue = [];
            foeActionTimestamp = 0;
        }
        return;
    }
    
    if (game.state !== 'play') return;
    
    const currentUnit = game.getCurrentUnit();
    
    switch (e.key) {
        case 'Enter':
            if (currentUnit && currentUnit.team === 'player' && !currentUnit.hasActed) {
                game.endTurn();
                game.selectedUnit = null;
                game.attackingMode = false;
            }
            break;
        case 'Escape':
            game.selectedUnit = null;
            game.attackingMode = false;
            break;
        case 'Tab':
            e.preventDefault();
            const playerUnits = game.units.filter(u => u.team === 'player' && u.isAlive() && !u.hasActed);
            if (playerUnits.length > 0) {
                const idx = playerUnits.indexOf(game.selectedUnit);
                const nextIdx = (idx + 1) % playerUnits.length;
                game.selectedUnit = playerUnits[nextIdx];
            }
            break;
        case 'a':
        case 'A':
            if (currentUnit && currentUnit.team === 'player' && !currentUnit.hasActed) {
                game.attackingMode = !game.attackingMode;
            }
            break;
        case 'w':
        case 'W':
            if (currentUnit && currentUnit.team === 'player' && !currentUnit.hasActed) {
                game.endTurn();
                game.selectedUnit = null;
                game.attackingMode = false;
            }
            break;
        case 'm':
        case 'M':
            ui.toggleMute();
            audio.updateGain(ui.isMuted());
            break;
    }
});

ui.setButtons({
    wait: () => {
        const unit = game.getCurrentUnit();
        if (unit && unit.team === 'player' && !unit.hasActed) {
            game.endTurn();
            game.selectedUnit = null;
            game.attackingMode = false;
        }
    },
    attack: () => {
        const unit = game.getCurrentUnit();
        if (unit && unit.team === 'player' && !unit.hasActed) {
            game.attackingMode = !game.attackingMode;
        }
    }
});

render.render(game);
ui.renderCurrentUnitCard(null);
ui.renderInitiativeTrack([], 0);
ui.renderForecastPanel(null);
requestAnimationFrame(gameLoop);

// debug/testing hook (also lets QA scripts inspect state)
window.__game = game;
window.__render = render;
window.__ui = ui;