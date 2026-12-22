"""Regression: building multilingual pages must not depend on the OS text encoding.

Run with Python 3.10+. No browser or third-party dependencies required.
"""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory(prefix='PU Waly encoding ') as tmp:
    copy = Path(tmp) / 'PU Waly'
    shutil.copytree(ROOT, copy, ignore=shutil.ignore_patterns('dist', '.git', '__pycache__', 'private'))
    env = dict(os.environ, PYTHONUTF8='0', PYTHONCOERCECLOCALE='0',
               LC_ALL='C', PYTHONIOENCODING='utf-8')

    # Fail if pathlib (or any application file I/O) falls back to its default encoding.
    subprocess.run([sys.executable, '-X', 'utf8=0', '-X', 'warn_default_encoding',
                    '-W', 'error::EncodingWarning', 'build.py'],
                   cwd=copy, env=env, check=True)
    print('PASS build without UTF-8 mode and without implicit text encoding')

    # Emulate Western Windows CP1252 for any unspecified pathlib text encoding,
    # even when the test is run on a UTF-8 Linux/macOS host.
    cp1252_build = """
import io, runpy
text_encoding = io.text_encoding
def windows_default(encoding, stacklevel=2):
    return 'cp1252' if encoding is None or encoding == 'locale' else text_encoding(encoding, stacklevel)
io.text_encoding = windows_default
runpy.run_path('build.py', run_name='__main__')
"""
    subprocess.run([sys.executable, '-X', 'utf8=0', '-c', cp1252_build],
                   cwd=copy, env=env, check=True)
    print('PASS build with simulated CP1252 default')
    for name in ('index.html', 'admission-guide.html', 'campus.html', 'updates.html', 'about.html', 'calculator.html'):
        html = (copy / 'dist' / name).read_text(encoding='utf-8')
        assert 'اردو' in html and 'آزاد طلبہ کمیونٹی' in html, name
        assert '\ufffd' not in html, name
    catalogue = json.loads((copy / 'programs-data.js').read_text(encoding='utf-8').split(' = ', 1)[1].strip().rstrip(';'))
    assert len(list((copy / 'dist' / 'programs').glob('*.html'))) == len(catalogue)
    subprocess.run([sys.executable, '-X', 'utf8=0', '-X', 'warn_default_encoding',
                    '-W', 'error::EncodingWarning', 'source_review.py'],
                   cwd=copy, env=env, check=True)
    print('PASS generated UTF-8 pages, catalogue and source dashboard')
