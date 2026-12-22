"""Preview only. No public listener, external forms or email."""
import os,sys,subprocess,webbrowser,http.server,json,base64,binascii
from pathlib import Path
from editor import save,experience,review_fields
os.chdir(Path(__file__).parent)
subprocess.run([sys.executable,'-X','utf8','build.py'],check=True)
PUBLIC=Path('dist').resolve()
HOST='127.0.0.1:8765'
URL='http://'+HOST
class Local(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(PUBLIC),**kwargs)
 def log_message(self,*a):pass
 def do_GET(self):
  if self.headers.get('Host')!=HOST:return self.send_error(403)
  if self.path=='/local-only':
   self.send_response(200);self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(b'local-v9')
  else:super().do_GET()
 def do_POST(self):
  if self.path!='/private-experience' or self.headers.get('Host')!=HOST or self.headers.get('Origin')!=URL or self.headers.get('Content-Type')!='application/json':return self.send_error(403)
  try:
   n=int(self.headers['Content-Length'])
   if not 0<n<=2700000:raise ValueError()
   data=json.loads(self.rfile.read(n))
   if not isinstance(data,dict):raise ValueError()
   if set(data)==set(experience+['consent']) and data.get('consent') is True:
    data.pop('consent')
    # Legacy local-only structured preview API.
    save('experience',data)
   else:
    if not set(data) in (set(review_fields+['consent']),set(review_fields+['consent','attachment'])) or data.get('consent') is not True:raise ValueError()
    attachment=data.pop('attachment',None)
    if attachment is not None:
     if not isinstance(attachment,dict) or set(attachment)!=set(['type','data']):raise ValueError()
     raw=base64.b64decode(attachment['data'],validate=True)
     attachment=(attachment['type'],raw)
    if not all(isinstance(data[k],str) for k in review_fields):raise ValueError()
    save('experience',data,attachment)
  except (ValueError,TypeError,KeyError,binascii.Error):return self.send_error(400)
  self.send_response(201);self.end_headers()
with http.server.ThreadingHTTPServer(('127.0.0.1',8765),Local) as srv:
 print(URL,flush=True)
 if '--no-browser' not in sys.argv:webbrowser.open(URL)
 try:srv.serve_forever()
 except KeyboardInterrupt:pass
