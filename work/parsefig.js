const fs = require('fs');
const zlib = require('zlib');

const raw = fs.readFileSync('../winterquiz.fig');
console.log('fig size', raw.length);
let off = 0;
const chunks = [];
while (off < raw.length) {
  if (raw.readUInt32LE(off) !== 0x0a181416) { console.log('bad magic at', off); break; }
  const len = raw.readUInt32LE(off + 4);
  const type = raw[off + 8];
  const body = raw.subarray(off + 9, off + 9 + len - 5);
  chunks.push({ type, body });
  off += 9 + len - 5;
}
console.log('chunks:', chunks.map(c => [c.type, c.body.length]));

for (let i = 0; i < chunks.length; i++) {
  const b = chunks[i].body;
  let out = null;
  try { out = zlib.inflateRawSync(b); } catch (e) {}
  if (!out) { try { out = zlib.inflateSync(b); } catch (e) {} }
  if (!out) { try { out = zlib.gunzipSync(b); } catch (e) {} }
  console.log('chunk', i, 'len', b.length, 'inflated', out ? out.length : 'NO', out ? JSON.stringify(out.subarray(0, 80).toString('latin1').replace(/[^\x20-\x7e]/g, '.')) : '');
  if (out) fs.writeFileSync(`chunk_${i}.bin`, out);
}
