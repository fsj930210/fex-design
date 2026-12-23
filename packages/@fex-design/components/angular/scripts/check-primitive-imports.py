import re
import pathlib

BASE = pathlib.Path('src')

prim_sel = {}
for f in (BASE / 'primitive').rglob('*.ts'):
    text = f.read_text(encoding='utf-8', errors='ignore')
    for m in re.finditer(r"selector:\s*'([^']+)'", text):
        for attr in re.findall(r'\[([a-zA-Z]+)\]', m.group(1)):
            prim_sel.setdefault(attr.lower(), set()).add(f.name)

SKIP = {
    'class', 'style', 'id', 'role', 'type', 'value', 'disabled', 'title', 'hidden',
    'tabindex', 'href', 'name', 'placeholder', 'attr', 'let', 'item', 'state', 'label',
    'defaultvalue', 'multiple', 'orientation', 'variant', 'dir', 'options', 'fieldnames',
    'classnames', 'styles', 'indicator', 'labeltemplate', 'indicatortemplate', 'data',
    'key', 'track', 'as', 'ngif', 'ngfor', 'text', 'icon', 'suffix', 'placement',
}

issues = []
for tpl in sorted((BASE / 'ui').rglob('*.html')):
    ts = tpl.with_suffix('.ts')
    if not ts.exists():
        continue
    html = tpl.read_text(encoding='utf-8', errors='ignore')
    src = ts.read_text(encoding='utf-8', errors='ignore')
    blk = re.search(r'imports:\s*\[([^\]]*)\]', src)
    imported = blk.group(1) if blk else ''
    used = set(re.findall(r'<[a-zA-Z-]+[^>]*?\s([a-z][a-zA-Z]*)=', html))
    for attr in sorted(used):
        low = attr.lower()
        if low in SKIP or low not in prim_sel:
            continue
        camel = None
        for c in re.findall(r'\b([A-Z][a-zA-Z0-9]*)\b', src):
            if c.lower() == low:
                camel = c
                break
        if camel and camel not in imported:
            issues.append(f'{tpl} 用了 <... {attr}> 但 imports 缺 {camel}')

print('=== 疑似缺失 imports ===')
for i in issues:
    print('  !', i)
if not issues:
    print('  OK 未发现问题')
