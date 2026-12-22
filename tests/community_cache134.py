"""Switching community availability must also change the offline cache revision."""
import os, subprocess, sys, tempfile, shutil
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
    p=Path(tmp)/'repo'
    shutil.copytree(root,p,ignore=shutil.ignore_patterns('.git','dist','__pycache__','.pu-waly-stage-*'))
    revisions=[]
    for enabled in ['0','1','0']:
        subprocess.run([sys.executable,'build.py','https://example.org'],cwd=p,check=True,env={**os.environ,'COMMUNITY_ENABLED':enabled})
        d=p/'dist'
        assert ('name="community-api"' in (d/'network.html').read_text(encoding='utf8'))==(enabled=='1')
        sw=(d/'sw.js').read_text(encoding='utf8')
        assert "['network.html','board.js','notices.js'" in sw
        revisions.append(sw)
    assert revisions[0]!=revisions[1] and revisions[0]==revisions[2]
    print('PASS cache version changes on activation and deactivation; community network-first')
