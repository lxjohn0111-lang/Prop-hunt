#!/usr/bin/env python3
"""Build the CrazyGames upload: one self-contained index.html (all JS and CSS inlined), zipped on its own.

    python3 tools/build_crazygames.py      (or: npm run build:crazygames)

Writes crazygames/index.html and crazygames/prop-panic-crazygames.zip (the zip holds index.html only).
The build has no game server (VITE_SERVER_URL=off): every match runs in the page with bots.
"""
import glob, os, re, shutil, subprocess, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'crazygames')
TMP = os.path.join(ROOT, 'dist-crazygames')
SDK = '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>'


def main():
    shutil.rmtree(TMP, ignore_errors=True)
    env = dict(os.environ, VITE_SERVER_URL='off')
    subprocess.run(['npx', 'vite', 'build', '--outDir', TMP, '--emptyOutDir'], cwd=ROOT, env=env, check=True)
    js_files, css_files = glob.glob(os.path.join(TMP, 'assets', '*.js')), glob.glob(os.path.join(TMP, 'assets', '*.css'))
    others = [f for f in glob.glob(os.path.join(TMP, '**', '*'), recursive=True)
              if os.path.isfile(f) and f not in js_files + css_files and not f.endswith('index.html')]
    if len(js_files) != 1 or len(css_files) != 1 or others:
        sys.exit(f'expected one JS and one CSS file and nothing else, got {js_files} {css_files} {others}')
    js = open(js_files[0], encoding='utf-8').read().replace('</script', '<\\/script').replace('<!--', '<\\!--')
    css = open(css_files[0], encoding='utf-8').read()
    html = open(os.path.join(TMP, 'index.html'), encoding='utf-8').read()
    html = re.sub(r'\s*<script type="module" crossorigin src="[^"]+"></script>', '', html)
    html = re.sub(r'\s*<link rel="stylesheet" crossorigin href="[^"]+">', lambda m: '\n  <style>' + css + '</style>', html)
    # the CrazyGames SDK goes in the head, before the game code, as their docs ask
    html = html.replace('<title>', SDK + '\n  <title>', 1)
    html = html.replace('</body>', '  <script type="module">' + js + '</script>\n</body>')
    for bad in ('src="/', "src='/", 'href="/', 'assets/'):
        if bad in html.split('<script type="module">')[0]:
            sys.exit(f'absolute or external asset path left in the page head: {bad}')
    os.makedirs(OUT, exist_ok=True)
    page = os.path.join(OUT, 'index.html')
    open(page, 'w', encoding='utf-8').write(html)
    zpath = os.path.join(OUT, 'prop-panic-crazygames.zip')
    if os.path.exists(zpath):
        os.remove(zpath)
    with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        z.write(page, 'index.html')
    shutil.rmtree(TMP, ignore_errors=True)
    print(f'{page}: {os.path.getsize(page) / 1e6:.2f} MB\n{zpath}: {os.path.getsize(zpath) / 1e6:.2f} MB (index.html only)')


if __name__ == '__main__':
    main()
