export const LEVELS = [
    {
        name: 'Level 1',
        width: 12,
        height: 9,
        terrain: [
            [0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,2,2,0,0,0,0,0,2,2,0],
            [0,2,2,2,0,0,0,0,0,2,2,0],
            [0,2,0,0,0,0,0,0,0,0,2,0],
            [0,0,0,0,3,3,0,0,0,0,0,0],
            [0,0,0,0,3,3,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0]
        ],
        playerUnits: [
            { type: 'vanguard', x: 1, y: 1 },
            { type: 'skirmisher', x: 4, y: 1 },
            { type: 'pyromancer', x: 1, y: 3 }
        ],
        foeUnits: [
            { type: 'brute', x: 11, y: 7 },
            { type: 'brute', x: 10, y: 7 }
        ],
        vents: [
            { x: 6, y: 3, cooldown: 3 },
            { x: 6, y: 5, cooldown: 2 }
        ]
    },
    {
        name: 'Level 2',
        width: 12,
        height: 9,
        terrain: [
            [2,2,0,0,0,0,0,0,0,2,2,2],
            [2,0,0,0,0,0,0,0,0,0,2,0],
            [0,0,0,2,2,0,0,2,2,0,0,0],
            [0,0,0,2,0,3,3,0,2,0,0,0],
            [0,0,0,0,3,3,3,3,0,0,0,0],
            [0,0,0,0,3,3,3,3,0,0,0,0],
            [0,2,2,0,0,0,0,0,2,2,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0]
        ],
        playerUnits: [
            { type: 'vanguard', x: 1, y: 1 },
            { type: 'skirmisher', x: 6, y: 1 },
            { type: 'pyromancer', x: 11, y: 1 },
            { type: 'vanguard', x: 1, y: 3 }
        ],
        foeUnits: [
            { type: 'brute', x: 9, y: 7 },
            { type: 'brute', x: 11, y: 7 },
            { type: 'brute', x: 9, y: 8 }
        ],
        vents: [
            { x: 4, y: 2, cooldown: 4 },
            { x: 8, y: 2, cooldown: 3 },
            { x: 5, y: 5, cooldown: 2 },
            { x: 7, y: 5, cooldown: 3 },
            { x: 3, y: 6, cooldown: 2 }
        ]
    },
    {
        name: 'Level 3',
        width: 12,
        height: 9,
        terrain: [
            [0,0,0,0,0,0,0,0,0,0,0,0],
            [0,0,2,2,0,0,0,0,2,2,0,0],
            [0,2,2,2,0,0,0,0,2,2,0,0],
            [2,0,0,0,0,0,0,0,0,0,0,2],
            [0,0,0,0,4,0,4,0,0,0,0,0],
            [0,0,0,0,3,3,3,3,0,0,0,0],
            [0,2,2,0,3,3,3,3,0,2,2,0],
            [0,0,2,0,0,0,0,0,2,0,0,0],
            [0,0,0,0,0,0,0,0,0,0,0,0]
        ],
        playerUnits: [
            { type: 'vanguard', x: 1, y: 1 },
            { type: 'skirmisher', x: 5, y: 1 },
            { type: 'pyromancer', x: 10, y: 1 },
            { type: 'vanguard', x: 10, y: 3 },
            { type: 'skirmisher', x: 1, y: 3 }
        ],
        foeUnits: [
            { type: 'brute', x: 9, y: 7 },
            { type: 'brute', x: 11, y: 7 },
            { type: 'warbrute', x: 10, y: 5 }
        ],
        vents: [
            { x: 2, y: 1, cooldown: 3 },
            { x: 9, y: 1, cooldown: 2 },
            { x: 2, y: 3, cooldown: 4 },
            { x: 9, y: 3, cooldown: 3 },
            { x: 3, y: 5, cooldown: 2 },
            { x: 9, y: 5, cooldown: 3 },
            { x: 5, y: 8, cooldown: 2 },
            { x: 8, y: 8, cooldown: 3 }
        ]
    }
];