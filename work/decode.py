import re, sys
import zstandard as zstd

names = ['chunk0.bin', 'chunk1.bin']
for name in names:
    data = open(name, 'rb').read()
    idxs = [m.start() for m in re.finditer(re.escape(b'\x28\xb5\x2f\xfd'), data)]
    print('==', name, 'zstd frames at', idxs[:20], 'count', len(idxs))
    d = zstd.ZstdDecompressor()
    for i in idxs[:5]:
        try:
            out = d.decompressobj().decompress(data[i:])
        except Exception as e:
            print(i, 'fail', e)
            continue
        s = out.decode('utf-8', 'replace')
        strings = re.findall(r'[\u0400-\u04ffA-Za-z][\u0400-\u04ffA-Za-z0-9 ,.:;!?«»%№\-()/]{3,}', s)
        seen = []
        for x in strings:
            if x not in seen:
                seen.append(x)
        print(i, 'outlen', len(out), 'strings', len(seen))
        with open(f'{name}.{i}.txt', 'w') as f:
            for x in seen:
                f.write(x + '\n')
