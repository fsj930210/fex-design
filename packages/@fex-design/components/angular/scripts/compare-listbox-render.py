import re
import subprocess
import sys
import urllib.request

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
BASE = "http://127.0.0.1:4110/?layer={layer}&component=listbox&demo={demo}"

SCENES = [
    'basic', 'group', 'multiple', 'controlled', 'custom-item',
    'orientation', 'variant', 'states', 'direction', 'css-variables',
]


def fetch(layer, demo):
    url = BASE.format(layer=layer, demo=demo)
    out = subprocess.run(
        [CHROME, '--headless=new', '--disable-gpu', '--dump-dom',
         '--virtual-time-budget=8000', url],
        capture_output=True, text=True, encoding='utf-8', errors='ignore',
    )
    return out.stdout


def summarize(html):
    """统计各部件渲染数量与关键 class 是否存在。"""
    count = lambda slot: html.count(f'data-slot="{slot}"')
    label = re.search(r'<span[^>]*data-slot="listbox-item-label"[^>]*>', html)
    indicator = re.search(r'<span[^>]*data-slot="listbox-item-indicator"[^>]*>', html)
    return {
        'root': count('listbox'),
        'item': count('listbox-item'),
        'group': count('listbox-group'),
        'group_label': count('listbox-group-label'),
        'label': count('listbox-item-label'),
        'indicator': count('listbox-item-indicator'),
        'label_flex1': bool(label and 'flex-1' in label.group(0)),
        'indicator_opacity0': bool(indicator and 'opacity-0' in indicator.group(0)),
        'indicator_aria_hidden': 'aria-hidden="true"' in html,
    }


fail = 0
for demo in SCENES:
    p = summarize(fetch('primitive', demo))
    u = summarize(fetch('ui', demo))
    same = p == u
    print(f"  {'OK  ' if same else 'DIFF'} {demo:<16} root={p['root']}/{u['root']} "
          f"item={p['item']}/{u['item']} label={p['label']}/{u['label']} "
          f"indicator={p['indicator']}/{u['indicator']}")
    if not same:
        fail += 1
        for key in p:
            if p[key] != u[key]:
                print(f"        差异 {key}: primitive={p[key]} ui={u[key]}")

print()
print('结论:', '全部一致' if fail == 0 else f'{fail} 个场景不一致')
sys.exit(1 if fail else 0)
