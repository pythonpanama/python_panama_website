import assert from 'node:assert/strict';
import test from 'node:test';
import { findUnusedFiles } from '../scripts/check-unused-files.mjs';

test('no hay archivos sin referencias en src, public, scripts ni tests', () => {
    assert.deepEqual(
        findUnusedFiles(),
        [],
        'Elimina estos archivos o agrégalos a KEEP en scripts/check-unused-files.mjs con su motivo.',
    );
});
