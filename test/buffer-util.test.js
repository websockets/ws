'use strict';

const assert = require('assert');
const vm = require('vm');

const { concat, concatSlow, toBuffer } = require('../lib/buffer-util');
const { EMPTY_BUFFER } = require('../lib/constants');

describe('bufferUtil', () => {
  describe('concat', () => {
    it('merges an array of buffers into a new buffer (1/3)', () => {
      const buf = concat([], 0);

      assert.strictEqual(buf.buffer.byteLength, 0);
      assert.notStrictEqual(buf, EMPTY_BUFFER);
      assert.deepStrictEqual(buf, EMPTY_BUFFER);
    });

    it('merges an array of buffers into a new pooled buffer (2/3)', () => {
      const bufIn = Buffer.from('a');

      assert.ok(bufIn.buffer.byteLength > bufIn.length);

      const bufOut = concat([bufIn], 1);

      assert.strictEqual(bufOut, bufIn);
    });

    it('merges an array of buffers into a new pooled buffer (3/3)', () => {
      const buf1 = Buffer.from([1, 2]);
      const buf2 = Buffer.from([3, 4]);

      assert.ok(buf1.buffer.byteLength > buf1.length);
      assert.ok(buf2.buffer.byteLength > buf2.length);

      const buf = concat([buf1, buf2], 4);

      assert.ok(buf.buffer.byteLength > 4);
      assert.deepStrictEqual(buf, Buffer.from([1, 2, 3, 4]));
    });

    it('never returns uninitialized data', () => {
      const buf = concat([Buffer.from([1, 2]), Buffer.from([3, 4])], 6);

      assert.deepStrictEqual(buf, Buffer.from([1, 2, 3, 4]));
    });
  });

  describe('concatSlow', () => {
    it('merges an array of buffers into a new unpooled buffer (1/4)', () => {
      const buf = concatSlow([], 0);

      assert.strictEqual(buf.buffer.byteLength, 0);
      assert.notStrictEqual(buf, EMPTY_BUFFER);
      assert.deepStrictEqual(buf, EMPTY_BUFFER);
    });

    it('merges an array of buffers into a new unpooled buffer (2/4)', () => {
      const bufIn = Buffer.allocUnsafe(1).fill('a');

      assert.ok(bufIn.buffer.byteLength > bufIn.length);

      const bufOut = concatSlow([bufIn], 1);

      assert.strictEqual(bufOut.buffer.byteLength, 1);
      assert.deepStrictEqual(bufOut, bufIn);
    });

    it('merges an array of buffers into a new unpooled buffer (3/4)', () => {
      const bufIn = Buffer.alloc(1, 'a');

      assert.strictEqual(bufIn.buffer.byteLength, 1);

      const bufOut = concatSlow([bufIn], 1);

      assert.strictEqual(bufIn, bufOut);
    });

    it('merges an array of buffers into a new unpooled buffer (4/4)', () => {
      const buf1 = Buffer.from([1, 2]);
      const buf2 = Buffer.from([3, 4]);

      assert.ok(buf1.buffer.byteLength > buf1.length);
      assert.ok(buf2.buffer.byteLength > buf2.length);

      const buf = concatSlow([buf1, buf2], 4);

      assert.strictEqual(buf.buffer.byteLength, 4);
      assert.deepStrictEqual(buf, Buffer.from([1, 2, 3, 4]));
    });

    it('never returns uninitialized data', () => {
      const buf = concatSlow([Buffer.from([1, 2]), Buffer.from([3, 4])], 6);

      assert.deepStrictEqual(buf, Buffer.from([1, 2, 3, 4]));
    });
  });

  describe('toBuffer', () => {
    it('sets `readOnly` to `false` if the data is copied', () => {
      for (const data of ['foo', [1, 2, 3]]) {
        const buf = toBuffer(data);

        assert.ok(buf.equals(Buffer.from(data)));
        assert.strictEqual(toBuffer.readOnly, false);
      }
    });

    it('sets `readOnly` to `true` if the data might be shared', () => {
      const arrayBuffer = new ArrayBuffer(4);

      for (const data of [
        Buffer.alloc(4),
        arrayBuffer,
        new Uint16Array(arrayBuffer),
        new SharedArrayBuffer(4),
        vm.runInNewContext('new ArrayBuffer(4)')
      ]) {
        const buf = toBuffer(data);

        assert.strictEqual(buf.length, 4);
        assert.strictEqual(toBuffer.readOnly, true);
      }
    });
  });
});
