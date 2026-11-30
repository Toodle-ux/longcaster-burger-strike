export const CAPACITY_ML = 80;
export const DROP_INTERVAL_MS = 120;
const SERVING_DROPS = 4;

export class Mission {
  constructor() { this.reset(); }
  reset() {
    this.ml = CAPACITY_ML;
    this.score = 0;
    this.squeeze = null;
    this.pending = new Set();
  }
  get finished() { return this.score > 0 || (this.ml === 0 && !this.pending.size); }
  start() {
    if (!this.squeeze && this.ml && !this.score) this.squeeze = {hits:0};
  }
  stop() { this.squeeze = null; }
  dispense(aim) {
    if (!this.squeeze || !this.ml || this.score || aim === 'unavailable') return null;
    const drop = {squeeze:this.squeeze, aim};
    this.ml--;
    this.pending.add(drop);
    return drop;
  }
  land(drop, aim) {
    if (!this.pending.delete(drop) || this.score) return null;
    const chain = drop.squeeze;
    // Losing a valid lock in flight is inconclusive. Firing without one spills sauce.
    if (aim === 'unavailable' || (drop.aim === 'hit' && aim === 'unknown')) {
      chain.hits = 0;
      return 'unknown';
    }
    if (drop.aim !== 'hit' || aim !== 'hit') {
      chain.hits = 0;
      return 'miss';
    }
    if (++chain.hits < SERVING_DROPS) return 'hit';
    this.score = 400;
    this.stop();
    return 'served';
  }
}
