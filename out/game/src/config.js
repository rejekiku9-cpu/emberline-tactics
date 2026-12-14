export const TILE = 64;

export const PALETTE = {
    dark: '#1a1a2e',
    plain: '#2e3a5e',
    forest: '#255225',
    rock: '#5a5a5a',
    fire: '#ff4500',
    emberVent: '#5a2a1a',
    player: '#4a90e2',
    foe: '#d04040',
    selected: '#ffff0044',
    reachable: '#ffffff22',
    attackRange: '#ffa50066',
    forestTree: '#1a3a1a',
    emberGlow: '#ff8c00'
};

export const UNIT_TYPES = {
    vanguard: { hp: 26, mp: 4, range: 1, dmg: [5, 8], moveShape: 'walk', initiative: 6, shape: 'vanguard', team: 'player' },
    skirmisher: { hp: 18, mp: 5, range: 4, dmg: [4, 7], needsLOS: true, initiative: 5, shape: 'skirmisher', team: 'player' },
    pyromancer: { hp: 14, mp: 4, range: 3, dmg: [6, 9], splash: true, initiative: 4, shape: 'pyromancer', team: 'player' },
    brute: { hp: 22, mp: 3, range: 1, dmg: [6, 10], initiative: 3, shape: 'brute', team: 'foe' },
    warbrute: { hp: 32, mp: 3, range: 1, dmg: 8, initiative: 3, shape: 'brute', team: 'foe', name: 'Warbrute' }
};

export const TERRAIN = {
    plain: { Defense: 0, passable: true, moveCost: 1, name: 'plain' },
    forest: { Defense: 2, passable: true, moveCost: 2, name: 'forest' },
    rock: { Defense: 0, passable: false, moveCost: 999, name: 'rock' },
    fire: { Defense: -2, passable: false, moveCost: 999, name: 'fire' },
    emberVent: { Defense: 0, passable: true, moveCost: 1, erupt: false, cooldown: 0, name: 'emberVent' }
};

export { LEVELS } from './levels.js';