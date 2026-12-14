export class Audio {
    constructor() {
        this.enabled = true;
        this.ctx = null;
    }

    init() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            this.enabled = false;
        }
    }

    playOscillator(frequency, type, duration, isMuted = false) {
        if (!this.enabled || isMuted || !this.ctx) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = type || 'sine';
        osc.frequency.value = frequency || 440;
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
        
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    attackSound(isMuted = false) {
        this.playOscillator(120, 'sawtooth', 0.15, isMuted);
    }

    eruptSound(isMuted = false) {
        if (isMuted) return;
        for (let i = 0; i < 3; i++) {
            this.playOscillator(80 + i * 40, 'square', 0.1, isMuted);
        }
    }

    winSound(isMuted = false) {
        if (isMuted) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(261.63, this.ctx.currentTime);
        osc.frequency.setValueAtTime(329.63, this.ctx.currentTime + 0.3);
        osc.frequency.setValueAtTime(392, this.ctx.currentTime + 0.6);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 1);
        osc.start();
        osc.stop(this.ctx.currentTime + 1);
    }

    toggleMute() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    isMuted() {
        return !this.enabled;
    }

    updateGain(muted) {
        this.enabled = !muted;
    }
}