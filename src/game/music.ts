import { Howl } from 'howler';

export class MusicManager {
  private current: Howl | null = null;
  private isMuted: boolean = false;
  private tracks: string[] = [];
  private currentTrackIndex: number = -1;
  private volume: number = 0.5;
  public currentTrackName: string = "None";

  async init() {
    await this.refresh();
  }

  async refresh() {
    try {
      const res = await fetch('/api/music');
      const data = await res.json();
      if (Array.isArray(data)) {
        this.tracks = data;
        console.log('Music list updated:', this.tracks);
      }
    } catch (e) {
      console.error('Failed to load music list', e);
    }
  }

  playRandom() {
    if (this.tracks.length === 0) {
        console.warn('No tracks available to play. Attempting refresh.');
        this.refresh().then(() => {
            if (this.tracks.length > 0) this.playTrack(Math.floor(Math.random() * this.tracks.length));
        });
        return;
    }
    const index = Math.floor(Math.random() * this.tracks.length);
    this.playTrack(index);
  }

  next() {
    if (this.tracks.length === 0) return;
    const nextIndex = (this.currentTrackIndex + 1) % this.tracks.length;
    this.playTrack(nextIndex);
  }

  private playTrack(index: number) {
    if (this.current) {
      this.current.stop();
      this.current.unload();
    }

    this.currentTrackIndex = index;
    const file = this.tracks[index];
    if (!file) {
      this.currentTrackName = "None";
      return;
    }
    this.currentTrackName = file.replace(/\.(mp3|wav)$/, '');

    const trackPath = `/background_music/${file}`;
    this.current = new Howl({
      src: [trackPath],
      html5: true,
      loop: true,
      volume: this.volume,
      onloaderror: () => console.warn(`Music track not found: ${trackPath}`),
    });

    if (!this.isMuted) {
      this.current.play();
    }
  }

  setVolume(val: number) {
    this.volume = val;
    if (this.current) {
      this.current.volume(val);
    }
  }

  getVolume() {
    return this.volume;
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.current) {
      if (this.isMuted) this.current.pause();
      else this.current.play();
    }
    return this.isMuted;
  }
}

export const musicManager = new MusicManager();
musicManager.init(); // Self-init
