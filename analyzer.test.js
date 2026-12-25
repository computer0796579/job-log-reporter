const test = require('node:test');
const assert = require('node:assert/strict');
const { analyze } = require('./analyzer.js');

test('reports a transfer shortfall without guessing a filename', () => {
  const log = 'request id is A (1 file(s))\r\nrequest id is B (1 file(s))\r\nMultiple Get AUDIT*.pdf\r\nAUDIT_a.pdf\r\nTransferred 1 files from host\r\n4,247,468 bytes in 1 seconds';
  const report = analyze(log, '/tmp/job.log');
  for (const line of ['Source: /tmp/job.log', 'Requested: 2', 'Transferred: 1', 'Bytes: 4247468', 'Seconds: 1', 'Result: FAIL', 'Missing transfers: 1', 'Request IDs (2):', 'Transferred files (1):']) assert.ok(report.includes(line), line);
});
test('passes matching counts', () => {
  assert.match(analyze('request id is A\nMultiple Get *.pdf\na.pdf\nTransferred 1 file'), /Result: PASS/);
});
test('flags inconsistent summaries and incomplete logs', () => {
  assert.match(analyze('request id is A\nMultiple Get *.pdf\na.pdf\nTransferred 2 files'), /Result: REVIEW/);
  assert.match(analyze('request id is A'), /Result: REVIEW/);
  assert.throws(() => analyze('unrelated text'));
});
test('handles extra transfers and duplicate IDs', () => {
  assert.match(analyze('request id is A\nMultiple Get *.pdf\na.pdf\nb.pdf\nTransferred 2 files'), /Result: FAIL/);
  assert.match(analyze('request id is A\nrequest id is A\nMultiple Get *.pdf\na.pdf\nTransferred 1 file'), /Result: REVIEW/);
});
