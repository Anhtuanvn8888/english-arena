import base64, gzip, json, pathlib, zipfile
import argparse

parser=argparse.ArgumentParser()
parser.add_argument("source",type=pathlib.Path)
args=parser.parse_args()
target=pathlib.Path(__file__).resolve().parent.parent/'www'
records=[]
with zipfile.ZipFile(args.source) as source:
    names=source.namelist()
    files=sorted(n for n in names if '/data/entries/' in n and n.endswith('.jsonl'))
    license_file=next(n for n in names if n.endswith('/dict-en-vi/LICENSE-DATA'))
    for name in files:
        for line in source.read(name).splitlines():
            if not line.strip():
                continue
            row=json.loads(line)
            ipa=row.get('pron') or ''
            records.append([row['headword'],row.get('pos',''),ipa,row['senses_vi'],
                            row.get('inflections',[]),row.get('gloss_en',[])])
    assert len(records)==155139 and all(row[0] and row[3] for row in records)
    (target/'dictionary-license.txt').write_bytes(source.read(license_file))
payload=json.dumps(records,ensure_ascii=False,separators=(',',':')).encode()
encoded=base64.b64encode(gzip.compress(payload,compresslevel=8,mtime=0)).decode()
(target/'dictionary-data.js').write_text(
    '// thichhoc-dict v0.9.0, CC BY-SA 4.0. See dictionary-license.txt.\n'
    'window.WORD_DICTIONARY_DATA = '+json.dumps(encoded)+';\n',encoding='utf-8')
print('Entries:',len(records),'unique headwords:',len({row[0] for row in records}),
      'payload bytes:',len(payload),'compressed base64:',len(encoded))

