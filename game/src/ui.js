export class UI {
    constructor() {
        this.logElement = document.getElementById('log');
        this.unitCardElement = document.getElementById('unitCard');
        this.initiativeElement = document.getElementById('initiative');
        this.forecastElement = document.getElementById('forecast');
        this.btnWait = document.getElementById('btnWait');
        this.btnAttack = document.getElementById('btnAttack');
        this.mute = false;
        this.handlers = {};
        this.setupButtons();
    }

    setupButtons() {
        this.btnWait.addEventListener('click', () => {
            if (this.handlers.wait) this.handlers.wait();
        });
        this.btnAttack.addEventListener('click', () => {
            if (this.handlers.attack) this.handlers.attack();
        });
    }

    setButtons(handlers) {
        this.handlers = { ...this.handlers, ...handlers };
    }

    appendLog(message) {
        const line = document.createElement('div');
        line.textContent = message;
        line.style.padding = '4px 0';
        line.style.fontSize = '12px';
        this.logElement.appendChild(line);
        this.logElement.scrollTop = this.logElement.scrollHeight;
    }

    renderCurrentUnitCard(unit) {
        if (!unit) {
            this.unitCardElement.innerHTML = '<h3>No unit selected</h3><div class="stat">HP: --</div><div class="stat">MP: --</div>';
            return;
        }
        const html = `
            <h3>${unit.name}</h3>
            <div class="stat">HP: ${unit.hp}/${unit.maxHp}</div>
            <div class="stat">MP: ${unit.mp}/${unit.maxMp}</div>
            <div class="stat">Range: ${unit.range}</div>
        `;
        this.unitCardElement.innerHTML = html;
    }

    renderInitiativeTrack(units, currentIndex) {
        const html = units.map((u, i) => {
            const cls = i === currentIndex ? 'chip current' : 'chip';
            const color = u.team === 'player' ? '--team-color: #4a90e2;' : '--team-color: #d04040;';
            const bg = u.team === 'player' ? '#4a90e2' : '#d04040';
            return `<div class="${cls}" style="background: ${bg}">${u.team === 'player' ? '♖' : '♜'} ${u.name}</div>`;
        }).join('');
        this.initiativeElement.innerHTML = `<div>${html}</div>`;
    }

    renderForecastPanel(f) {
        if (!f || f.blocked) {
            this.forecastElement.innerHTML = '<div style="color:#888">Hover an enemy in Attack Mode for a damage forecast</div>';
            return;
        }
        this.forecastElement.innerHTML = `
            <strong>Damage: ${f.loDmg} - ${f.hiDmg}</strong><br>
            ${f.terrainNote || 'No terrain bonus'}
        `;
    }

    syncLog(messages) {
        const existingCount = this.logElement.children.length;
        for (let i = existingCount; i < messages.length; i++) {
            this.appendLog(messages[i]);
        }
    }

    renderCombatLog(messages) {
        for (const msg of messages) {
            this.appendLog(msg);
        }
    }

    toggleMute() {
        this.mute = !this.mute;
        return this.mute;
    }

    isMuted() {
        return this.mute;
    }

    clearLog() {
        this.logElement.innerHTML = '';
    }

    getLogMessages() {
        return Array.from(this.logElement.children).map(el => el.textContent);
    }
}