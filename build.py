"""Generate only dist, using an isolated copy of the source templates."""
import os, shutil, subprocess, sys, tempfile
from layout13 import apply
from pathlib import Path
root=Path(__file__).resolve().parent
dest=root/'dist'
if dest.is_symlink() or (dest.exists() and not (dest/'.generated').is_file()):
    raise SystemExit('Unrecognized dist folder. Move it aside before building.')
# Netlify's clone is writable, but its parent directory is not.
# Keep staging on the same filesystem as dist for the final rename.
with tempfile.TemporaryDirectory(dir=root,prefix='.pu-waly-stage-') as tmp:
    stage=Path(tmp)
    for f in root.iterdir():
        if f.is_file() and (f.suffix in ('.py','.html','.js','.css','.json','.txt','.webmanifest','.png','.svg','.template','.ttf') or f.name=='_headers'):
            shutil.copyfile(f,stage/f.name)
    subprocess.run([sys.executable,'-B','render12.py',*sys.argv[1:]],cwd=stage,check=True)
    base=(sys.argv[1] if len(sys.argv)>1 else os.getenv('SITE_URL') or os.getenv('URL','')).rstrip('/')
    apply(stage/'dist',base)
    if os.getenv("COMMUNITY_ENABLED")=="1":
        page=stage/"dist/network.html"
        page.write_text(page.read_text(encoding="utf8").replace("</head>",'<meta name="community-api" content="enabled"></head>'),encoding="utf8")
    old=stage/'old'
    if dest.exists():dest.rename(old)
    try:(stage/'dist').rename(dest)
    except BaseException:
        if old.exists():old.rename(dest)
        raise
