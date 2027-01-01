'use strict';

const kDone = Symbol('kDone');
const kHeadIndex = Symbol('kHeadIndex');
const kQueue = Symbol('kQueue');
const kRun = Symbol('kRun');

/**
 * A very simple job queue with adjustable concurrency. Adapted from
 * https://github.com/STRML/async-limiter
 */
class Limiter {
  /**
   * Creates a new `Limiter`.
   *
   * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
   *     to run concurrently
   */
  constructor(concurrency) {
    this[kDone] = () => {
      this.active--;
      this[kRun]();
    };
    this.concurrency = concurrency || Infinity;
    this[kQueue] = [];
    this[kHeadIndex] = 0;
    this.active = 0;
  }

  /**
   * @type {Number}
   */
  get pending() {
    return this[kQueue].length - this[kHeadIndex];
  }

  /**
   * Adds a job to the queue.
   *
   * @param {Function} job The job to run
   * @public
   */
  add(job) {
    this[kQueue].push(job);
    this[kRun]();
  }

  /**
   * Removes a job from the queue and runs it if possible.
   *
   * @private
   */
  [kRun]() {
    if (this.active === this.concurrency) return;

    if (this.pending) {
      const job = this[kQueue][this[kHeadIndex]];

      this[kQueue][this[kHeadIndex]++] = null;

      if (this[kHeadIndex] * 2 >= this[kQueue].length) {
        this[kQueue].splice(0, this[kHeadIndex]);
        this[kHeadIndex] = 0;
      }

      this.active++;
      job(this[kDone]);
    }
  }
}

module.exports = Limiter;
