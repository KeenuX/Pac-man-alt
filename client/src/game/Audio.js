class AudioManager {
  constructor() {
    this.audioContext = null;
    this.enabled = true;
    this.sounds = {};
    this.initAudioContext();
  }

  initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  }

  resume() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playSound(type) {
    if (!this.enabled || !this.audioContext) return;

    this.resume();

    switch (type) {
      case 'pellet':
        this.playPellet();
        break;
      case 'powerPellet':
        this.playPowerPellet();
        break;
      case 'ghostEaten':
        this.playGhostEaten();
        break;
      case 'death':
        this.playDeath();
        break;
      case 'levelComplete':
        this.playLevelComplete();
        break;
      case 'ready':
        this.playReady();
        break;
      case 'extraLife':
        this.playExtraLife();
        break;
    }
  }

  playTone(frequency, duration, type = 'square', volume = 0.1, startTime = 0) {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gainNode.gain.value = volume;

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    const now = this.audioContext.currentTime + startTime;
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  playPellet() {
    const freq = 600 + Math.random() * 200;
    this.playTone(freq, 0.05, 'square', 0.08);
  }

  playPowerPellet() {
    this.playTone(400, 0.15, 'sine', 0.12);
    this.playTone(500, 0.15, 'sine', 0.12, 0.05);
    this.playTone(600, 0.15, 'sine', 0.12, 0.1);
  }

  playGhostEaten() {
    this.playTone(800, 0.1, 'square', 0.15);
    this.playTone(1000, 0.1, 'square', 0.15, 0.05);
    this.playTone(1200, 0.1, 'square', 0.15, 0.1);
    this.playTone(1400, 0.1, 'square', 0.15, 0.15);
  }

  playDeath() {
    const notes = [440, 415, 392, 370, 349, 330, 311, 294];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.15, 'sawtooth', 0.15, i * 0.1);
    });
  }

  playLevelComplete() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      this.playTone(freq, 0.2, 'sine', 0.15, i * 0.15);
    });
  }

  playReady() {
    this.playTone(440, 0.3, 'square', 0.15);
    this.playTone(554, 0.3, 'square', 0.15, 0.3);
    this.playTone(659, 0.5, 'square', 0.15, 0.6);
  }

  playExtraLife() {
    this.playTone(880, 0.1, 'sine', 0.15);
    this.playTone(1100, 0.1, 'sine', 0.15, 0.05);
    this.playTone(1320, 0.2, 'sine', 0.15, 0.1);
  }
}

export default new AudioManager();