'use strict';

const assert = require('assert');
const vm = require('vm');

const {
  concat,
  concatSlow,
  toArrayBuffer,
  toBuffer
} = require('../lib/buffer-util');
const { EMPTY_BUFFER } = require('../lib/constants');

describe('bufferUtil', () => {
  describe('concat', () => {
    it('never returns uninitialized data', () => {
      const buf = concat([Buffer.from([1, 2]), Buffer.from([3, 4])], 6);

      assert.ok(buf.equals(Buffer.from([1, 2, 3, 4])));
    });
  });

  describe('concatSlow', () => {
    it('merges an array of buffers into a new unpooled buffer (1/4)', () => {
      assert.strictEqual(EMPTY_BUFFER.buffer.byteLength, 0);
      assert.strictEqual(concatSlow([], 0), EMPTY_BUFFER);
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

  describe('toArrayBuffer', () => {
    it('returns the underlying `ArrayBuffer` if the buffer is unpooled', () => {
      const buf = Buffer.allocUnsafeSlow(4);

      assert.strictEqual(toArrayBuffer(buf), buf.buffer);
    });

    it('slices the underlying `ArrayBuffer` if the buffer is pooled', () => {
      const buf = Buffer.from([1, 2, 3, 4]);

      assert.ok(buf.buffer.byteLength > buf.length);

      const arrayBuffer = toArrayBuffer(buf);

      assert.ok(arrayBuffer instanceof ArrayBuffer);
      assert.notStrictEqual(arrayBuffer, buf.buffer);
      assert.deepStrictEqual(Buffer.from(arrayBuffer), buf);
    });

    it('does not return the underlying `ArrayBuffer` of `EMPTY_BUFFER`', () => {
      const buf1 = toArrayBuffer(EMPTY_BUFFER);
      const buf2 = toArrayBuffer(EMPTY_BUFFER);

      assert.ok(buf1 instanceof ArrayBuffer);
      assert.strictEqual(buf1.byteLength, 0);
      assert.notStrictEqual(buf1, EMPTY_BUFFER.buffer);
      assert.notStrictEqual(buf1, buf2);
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
