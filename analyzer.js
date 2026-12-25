(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.JobReport = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function analyze(text, source = 'job.log') {
    const lines = text.replace(/\r\n?/g, '\n').split('\n').map(s => s.trim());
    const ids = [];
    for (const line of lines) {
      const m = line.match(/\brequest\s+id\s+is\s+([\w.-]+)/i);
      if (m) ids.push(m[1]);
    }
    const marker = lines.findIndex(s => /^Multiple Get\b/i.test(s));
    const end = marker < 0 ? -1 : lines.findIndex((s, i) => i > marker && /^Transferred\b/i.test(s));
    const files = [];
    if (marker >= 0) {
      const section = lines.slice(marker + 1, end < 0 ? undefined : end);
      for (const line of section) {
        if (/^[^\\/:*?"<>|]+\.pdf$/i.test(line)) files.push(line);
      }
    }
    const summary = text.match(/Transferred\s+(\d+)\s+files?\b/i);
    const stats = text.match(/([\d,]+)\s+bytes\s+in\s+([\d.]+)\s+seconds?/i);
    if (!ids.length && marker < 0 && !summary) throw new Error('No request or transfer information found.');
    const count = summary ? Number(summary[1]) : files.length;
    const requested = ids.length;
    const missing = Math.max(0, requested - count);
    const warnings = [];
    if (!ids.length) warnings.push('No request IDs found; requested count is unknown.');
    if (!summary && marker < 0) warnings.push('No transfer summary or file list found.');
    if (summary && marker >= 0 && files.length !== count) warnings.push('Filename count differs from the transfer summary.');
    if (new Set(ids).size !== ids.length) warnings.push('Repeated request IDs are counted as separate requests.');
    const known = requested > 0 && (summary || marker >= 0);
    const result = !known || warnings.length ? 'REVIEW' : missing || count > requested ? 'FAIL' : 'PASS';
    if (count > requested && requested) warnings.push('More transfers than requests.');
    const out = ['DISCREPANCY REPORT', `  Source: ${source}`, `  Requested: ${requested || 'Unknown'}`,
      `  Transferred: ${summary || marker >= 0 ? count : 'Unknown'}`,
      `  Bytes: ${stats ? stats[1].replace(/,/g, '') : 'Unknown'}`, `  Seconds: ${stats ? stats[2] : 'Unknown'}`, '',
      `Result: ${result}`, `Missing transfers: ${known ? missing : 'Unknown'}`];
    if (known && missing) out.push('Request IDs are not paired with filenames, so the missing files cannot be named.');
    for (const warning of warnings) out.push(`Note: ${warning}`);
    out.push('', `Request IDs (${ids.length}):`, ...ids.map(s => `  ${s}`), '',
      `Transferred files (${files.length}):`, ...files.map(s => `  ${s}`));
    return out.join('\n') + '\n';
  }
  return { analyze };
});
