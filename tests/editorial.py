"""Synthetic fixtures run exclusively in a disposable copy. No network."""
from pathlib import Path
import os,sys,tempfile,json,shutil,subprocess
from datetime import datetime,timedelta,timezone
src=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(src))
import editor as ed
def fails(f):
 try:f()
 except ValueError:return
 raise AssertionError('Invalid operation accepted')
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)/'copy'
 shutil.copytree(src,root,ignore=shutil.ignore_patterns('dist','__pycache__','.git'))
 ed.ROOT=root;ed.PRIVATE=Path(tmp)/'queue'
 ed.write(root/'published.json',[])
 day=datetime.now(ed.PKT)+timedelta(days=30)
 post=dict(title='Study circle rehearsal',organizer='Fixture student club',source='https://example.org/club/post/50',at=day.isoformat(),venue='Training room',registration=None,eligibility=None,cost=None,published=None,expires=(day+timedelta(hours=2)).isoformat())
 item=ed.save('event',post);path=ed.PRIVATE/(item+'.json')
 fails(lambda:ed.save('event',dict(post,source=post['source']+'?share=1')))
 fails(lambda:ed.act('publish',item));fails(lambda:ed.act('verify',item))
 draft=ed.read(path);draft.update(identityEvidence='https://example.org/public/club',reviewNotes='PRIVATE_TEST_REVIEW')
 ed.write(path,draft);ed.act('verify',item)
 changed=ed.read(path);changed['card']['venue']='New room';ed.write(path,changed)
 fails(lambda:ed.act('approve',item));ed.act('changed',item)
 for op in ['verify','approve','publish']:ed.act(op,item)
 def build():
  subprocess.run([sys.executable,'build.py'],cwd=root,check=True,stdout=subprocess.DEVNULL)
  assert all(b'PRIVATE_TEST' not in f.read_bytes() for f in (root/'dist').rglob('*') if f.is_file())
 build()
 assert 'Study circle rehearsal' in (root/'dist/approved.js').read_text(encoding='utf-8')
 ed.act('cancel',item)
 for side in ['Helpful','Difficult']:
  values=dict(program='Fixture course',helped=side,difficult='Late notice',advice='Check the location')
  i=ed.save('experience',values)
  fails(lambda:ed.save('experience',values))
  fails(lambda:ed.save('experience',dict(values,advice='CNIC or password')))
  fails(lambda:ed.validate(dict(ed.read(ed.PRIVATE/(i+'.json'))['card'],status='published',private='flag')))
 bad=dict(kind='official',title='Untrusted',body='Fixture',source='https://pu.edu.pk.example.org/notice',published=None,session='Test',campus='Fixture',deadline=None,expires=day.isoformat(),id='0'*16,status='published',checked=ed.today())
 fails(lambda:ed.validate(bad))
 for action in ['changed','cancelled','expired']:
  notices=ed.read(root/'notices.json');notices[0]['status']=action;notices[0]['en']='PRIVATE_TEST_WITHDRAWN';ed.write(root/'notices.json',notices);build()
  assert 'Study circle rehearsal' not in (root/'dist/approved.js').read_text(encoding='utf-8')
 print('PASS duplicate, organizer gate, changed content, cancellation, approval, domain, positive and negative submissions, isolation')

