const fs = require('fs');
const pako = require('pako');
const kiwi = require('kiwi-schema');

const buf = fs.readFileSync('chunk1.bin');
let schemaOut = null, schemaStart = -1;
for (let start = 0; start < 64; start++) {
  try {
    const out = pako.inflateRaw(buf.subarray(start), { to: 'buffer' });
    if (out.length > 2000) {
      schemaOut = out; schemaStart = start;
      console.log('inflate ok at', start, 'len', out.length);
      break;
    }
  } catch (e) {}
}
if (!schemaOut) {
  const d = pako.inflateRaw;
  for (let start = 0; start < 64; start++) {
    try {
      const obj = new pako.Inflate();
      let chunks = [];
      obj.onData = (c) => chunks.push(c);
      const res = obj.append(Buffer.from(buf.subarray(start)), false);
      obj.flush();
      const out = Buffer.concat(chunks);
      if (out.length > 2000) {
        schemaOut = out; schemaStart = start;
        console.log('stream inflate ok at', start, 'len', out.length, 'err', obj.err);
        break;
      }
    } catch (e) {}
  }
}
if (!schemaOut) { console.log('FAILED to inflate anything'); process.exit(1); }
fs.writeFileSync('schema.kiwi.bin', schemaOut);
try {
  const schema = kiwi.decodeBinarySchema(schemaOut);
  fs.writeFileSync('schema.json', JSON.stringify(schema, null, 1));
  console.log('schema decoded. classes:', schema.definitions.filter(x=>x.fields).length);
} catch (e) {
  console.log('decodeBinarySchema failed:', e.message);
}
