"""SDK-independent minimal Android wrapper for local evaluation.
DEX and binary XML emitted explicitly; no third-party application code.
APK signed with v2 RSA-SHA256. Physical device validation remains necessary.
"""
import struct as S, zlib, hashlib as H, io, zipfile, pathlib, os
from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization as ser
from cryptography.hazmat.primitives.asymmetric import padding
P=pathlib.Path(__file__).resolve().parent.parent
OUT=pathlib.Path(os.environ.get("OUTPUT_DIR",P/"android/out")).resolve();OUT.mkdir(parents=True,exist_ok=True)
KEYDIR=pathlib.Path(os.environ.get("RENASCER_SIGNING_DIR",pathlib.Path.home()/".local/share/renascer-signing")).resolve()
u=lambda *v:S.pack('<'+'I'*len(v),*v)
h=lambda *v:S.pack('<'+'H'*len(v),*v)
def leb(n):
 b=bytearray()
 while n>=128:b.append((n&127)|128);n>>=7
 b.append(n);return bytes(b)
def align(b):b.extend(b'\0'*(-len(b)%4))
def lp(b):return u(len(b))+b
ACT='Landroid/app/Activity;'; APP='Lbr/renascer/novomundo/avaliacao/MainActivity;'; WEB='Landroid/webkit/WebView;'; VIEW='Landroid/view/View;'; WIN='Landroid/view/Window;'; WSET='Landroid/webkit/WebSettings;'; CLIENT='Landroid/webkit/WebViewClient;'; BUNDLE='Landroid/os/Bundle;'; CTX='Landroid/content/Context;'; STR='Ljava/lang/String;'; CB='Landroid/webkit/ValueCallback;'
SAFE='Lbr/renascer/novomundo/avaliacao/LocalClient;'
url='file:///android_asset/index.html'
allow=r'file:///android_asset/index[.]html|http://(?:10(?:[.]\d{1,3}){3}|192[.]168(?:[.]\d{1,3}){2}|172[.](?:1[6-9]|2\d|3[01])(?:[.]\d{1,3}){2}|169[.]254(?:[.]\d{1,3}){2})(?::\d{1,5})?/?'
save="typeof save==='function' && save();"
back=save+" typeof screen==='function' && screen('home');"
def m(c,n,r,*p):return(c,n,r,p)
ctor=m(APP,'<init>','V'); create=m(APP,'onCreate','V',BUNDLE); pause=m(APP,'onPause','V'); resume=m(APP,'onResume','V'); focus=m(APP,'onWindowFocusChanged','V','Z'); backM=m(APP,'onBackPressed','V')
methods={ctor,create,pause,resume,focus,backM,m(ACT,'<init>','V'),m(ACT,'onCreate','V',BUNDLE),m(ACT,'onPause','V'),m(ACT,'onResume','V'),m(ACT,'onWindowFocusChanged','V','Z'),m(ACT,'requestWindowFeature','Z','I'),m(ACT,'getWindow',WIN),m(WIN,'addFlags','V','I'),m(WIN,'getDecorView',VIEW),m(VIEW,'setSystemUiVisibility','V','I'),m(WEB,'<init>','V',CTX),m(WEB,'getSettings',WSET),m(WEB,'setBackgroundColor','V','I'),m(WEB,'setWebViewClient','V',CLIENT),m(CLIENT,'<init>','V'),m(ACT,'setContentView','V',VIEW),m(WEB,'loadUrl','V',STR),m(WEB,'evaluateJavascript','V',STR,CB),m(WEB,'onPause','V'),m(WEB,'onResume','V')}
safeCtor=m(SAFE,'<init>','V');safeOverride=m(SAFE,'shouldOverrideUrlLoading','Z',WEB,STR)
methods.update({safeCtor,safeOverride,m(STR,'matches','Z',STR),m(WEB,'canGoBack','Z'),m(WEB,'goBack','V')})
for n in ['setJavaScriptEnabled','setDomStorageEnabled','setAllowFileAccess','setAllowContentAccess','setAllowFileAccessFromFileURLs','setAllowUniversalAccessFromFileURLs','setMediaPlaybackRequiresUserGesture']:methods.add(m(WSET,n,'V','Z'))
types=sorted({APP,WEB}|{t for c,n,r,p in methods for t in (c,r,*p)})
short=lambda r,p: ''.join('L' if x.startswith(('L','[')) else x for x in (r,*p))
strings=sorted(set(types)|{n for c,n,r,p in methods}|{short(r,p) for c,n,r,p in methods}|{'game',url,save,back,allow})
si={s:i for i,s in enumerate(strings)}; ti={t:i for i,t in enumerate(types)}
protos=sorted({(r,p) for c,n,r,p in methods},key=lambda q:(ti[q[0]],tuple(ti[t] for t in q[1])))
pi={q:i for i,q in enumerate(protos)}
ms=sorted(methods,key=lambda q:(ti[q[0]],si[q[1]],pi[q[2:]])); mi={q:i for i,q in enumerate(ms)}
# code units in DEX format 35c, 21c, 22c, 11n, 21s and 31i.
def inv(op,q,*regs):
 assert len(regs)<=5 and max(regs,default=0)<16
 v=list(regs)+[0]*(5-len(regs));return [op|(len(regs)<<12)|(v[4]<<8),mi[q],v[0]|v[1]<<4|v[2]<<8|v[3]<<12]
def inst(op,a,b):return [op|(a<<8),b]
def obj(r,t):return inst(0x22,r,ti[t])
def cs(r,s):return inst(0x1a,r,si[s])
def cn(r,n):return [0x12|(r<<8)|((n&15)<<12)] if -8<=n<=7 else inst(0x13,r,n&65535) if -32768<=n<=32767 else [0x14|(r<<8),n&65535,(n>>16)&65535]
def mr(r):return [0x0c|(r<<8)]
def field(op,a,b):return [op|(a<<8)|(b<<12),0]
def call(c,n,r,p,regs,op=0x6e):return inv(op,m(c,n,r,*p),*regs)
def immersive(p):
 return call(ACT,'getWindow',WIN,[],[p])+mr(0)+call(WIN,'getDecorView',VIEW,[],[0])+mr(0)+cn(1,5894)+call(VIEW,'setSystemUiVisibility','V',['I'],[0,1])
codes={}
codes[ctor]=(1,1,1,call(ACT,'<init>','V',[],[0],0x70)+[0x0e])
a=call(ACT,'onCreate','V',[BUNDLE],[5,6],0x6f)+cn(0,1)+call(ACT,'requestWindowFeature','Z',['I'],[5,0])+call(ACT,'getWindow',WIN,[],[5])+mr(0)+cn(1,1152)+call(WIN,'addFlags','V',['I'],[0,1])+immersive(5)+obj(0,WEB)+call(WEB,'<init>','V',[CTX],[0,5],0x70)+field(0x5b,0,5)+cn(1,0xff041724)+call(WEB,'setBackgroundColor','V',['I'],[0,1])+call(WEB,'getSettings',WSET,[],[0])+mr(1)+cn(2,1)
for n in ['setJavaScriptEnabled','setDomStorageEnabled','setMediaPlaybackRequiresUserGesture']:a+=call(WSET,n,'V',['Z'],[1,2])
a+=cn(2,0)
for n in ['setAllowFileAccess','setAllowContentAccess','setAllowFileAccessFromFileURLs','setAllowUniversalAccessFromFileURLs']:a+=call(WSET,n,'V',['Z'],[1,2])
a+=obj(1,SAFE)+call(SAFE,'<init>','V',[],[1],0x70)+call(WEB,'setWebViewClient','V',[CLIENT],[0,1])+call(ACT,'setContentView','V',[VIEW],[5,0])+cs(1,url)+call(WEB,'loadUrl','V',[STR],[0,1])+[0x0e]
codes[create]=(7,2,2,a)
def guarded(body):return field(0x54,0,4)+[0x38,2+len(body)]+body
js=lambda v:cs(1,v)+cn(2,0)+call(WEB,'evaluateJavascript','V',[STR,CB],[0,1,2])
codes[pause]=(5,1,3,guarded(js(save)+call(WEB,'onPause','V',[],[0]))+call(ACT,'onPause','V',[],[4],0x6f)+[0x0e])
codes[resume]=(5,1,2,call(ACT,'onResume','V',[],[4],0x6f)+guarded(call(WEB,'onResume','V',[],[0]))+immersive(4)+[0x0e])
im=immersive(2)
codes[focus]=(4,2,2,call(ACT,'onWindowFocusChanged','V',['Z'],[2,3],0x6f)+[0x338,2+len(im)]+im+[0x0e])
goback=call(WEB,'goBack','V',[],[0])+[0x0e]
backcode=call(WEB,'canGoBack','Z',[],[0])+[0x10a,0x138,2+len(goback)]+goback+js(back)
codes[backM]=(5,1,3,guarded(backcode)+[0x0e])
codes[safeCtor]=(1,1,1,call(CLIENT,'<init>','V',[],[0],0x70)+[0x0e])
# Block every navigation that is not our bundled page or an exact private LAN IPv4 root.
codes[safeOverride]=(5,3,2,cs(0,allow)+call(STR,'matches','Z',[STR],[4,0])+[0x0a,0x0df,0x0100,0x0f])
# DEX data sections; map order is physical offset order.
off=112; maps=[]; sections=[]
def reserve(typ,n,size):
 global off
 x=off;off+=n*size;maps.append((typ,n,x));return x
sid=reserve(1,len(strings),4);tid=reserve(2,len(types),4);pid=reserve(3,len(protos),12);fid=reserve(4,1,8);mid=reserve(5,len(ms),8);cid=reserve(6,2,32)
dataoff=off;data=bytearray()
def pos():return dataoff+len(data)
def pad():data.extend(b'\0'*(-pos()%4))
so=[]; maps.append((0x2002,len(strings),pos()))
for s in strings:so.append(pos());data.extend(leb(len(s))+s.encode()+b'\0')
pad(); tl={}; maps.append((0x1001,len({p for r,p in protos if p}),pos()))
for p in sorted({p for r,p in protos if p},key=lambda p:tuple(ti[t] for t in p)):
 pad();tl[p]=pos();data.extend(u(len(p))+h(*(ti[t] for t in p)));pad()
maps.append((0x2001,len(codes),pos()));co={}
for q in sorted(codes,key=lambda q:mi[q]):
 pad();co[q]=pos();r,i,o,code=codes[q];data.extend(h(r,i,o,0)+u(0,len(code))+h(*code))
maps.append((0x2000,2,pos()));classdefs=[]
for cls,supercls,constructor,members,hasfield in sorted([(APP,ACT,ctor,[create,pause,resume,focus,backM],True),(SAFE,CLIENT,safeCtor,[safeOverride],False)],key=lambda c:ti[c[0]]):
 cd=pos();virtual=sorted(members,key=lambda q:mi[q])
 data.extend(leb(0)+leb(int(hasfield))+leb(1)+leb(len(virtual)))
 if hasfield:data.extend(leb(0)+leb(2))
 data.extend(leb(mi[constructor])+leb(0x10001)+leb(co[constructor]))
 prior=0
 for q in virtual:
  data.extend(leb(mi[q]-prior)+leb(4 if q in (pause,resume) else 1)+leb(co[q]));prior=mi[q]
 classdefs.append(u(ti[cls],0x11,ti[supercls],0,0xffffffff,0,cd,0))
pad();mo=pos();maps.append((0x1000,1,mo));maps.insert(0,(0,1,0))
data.extend(u(len(maps))+b''.join(h(t,0)+u(n,o) for t,n,o in maps))
body=b''.join(u(o) for o in so)+b''.join(u(si[t]) for t in types)+b''.join(u(si[short(r,p)],ti[r],tl.get(p,0)) for r,p in protos)+h(ti[APP],ti[WEB])+u(si['game'])+b''.join(h(ti[c],pi[r,p])+u(si[n]) for c,n,r,p in ms)+b''.join(classdefs)+data
assert len(body)+112==pos()
header=b'dex\n035\0'+b'\0'*24+u(112+len(body),112,0x12345678,0,0,mo,len(strings),sid,len(types),tid,len(protos),pid,1,fid,len(ms),mid,2,cid,len(data),dataoff)
dex=bytearray(header+body);dex[12:32]=H.sha1(dex[32:]).digest();dex[8:12]=u(zlib.adler32(dex[12:])&0xffffffff)
# Binary Android XML, resource identifiers for framework attributes.
ids={'label':0x1010001,'name':0x1010003,'exported':0x1010010,'screenOrientation':0x101001e,'configChanges':0x101001f,'versionCode':0x101021b,'versionName':0x101021c,'minSdkVersion':0x101020c,'targetSdkVersion':0x1010270,'hardwareAccelerated':0x10102d3,'usesCleartextTraffic':0x10104ec}
N=0xffffffff; uri='http://schemas.android.com/apk/res/android'; pkg='br.renascer.novomundo.avaliacao'
tags=[('manifest',[(None,'package',pkg),(uri,'versionCode',20261228),(uri,'versionName','0.53-avaliacao')]),('uses-permission',[(uri,'name','android.permission.INTERNET')]),('/uses-permission',[]),('uses-sdk',[(uri,'minSdkVersion',26),(uri,'targetSdkVersion',34)]),('/uses-sdk',[]),('application',[(uri,'label','RENASCER: NOVO MUNDO'),(uri,'hardwareAccelerated',True),(uri,'usesCleartextTraffic',True)]),('activity',[(uri,'name',pkg+'.MainActivity'),(uri,'exported',True),(uri,'screenOrientation',6),(uri,'configChanges',0x484)]),('intent-filter',[]),('action',[(uri,'name','android.intent.action.MAIN')]),('/action',[]),('category',[(uri,'name','android.intent.category.LAUNCHER')]),('/category',[]),('/intent-filter',[]),('/activity',[]),('/application',[]),('/manifest',[])]
resource_names=sorted(ids,key=ids.get);pool=resource_names+sorted(({uri,'android'}|{x.lstrip('/') for x,_ in tags}|{v for _,attrs in tags for ns,k,v in attrs if isinstance(v,str)}|{k for _,attrs in tags for ns,k,v in attrs})-set(resource_names))
ix={x:i for i,x in enumerate(pool)}; raw=bytearray(); offsets=[]
for s in pool:
 b=s.encode();assert len(b)<128;offsets.append(len(raw));raw.extend(bytes([len(s),len(b)])+b+b'\0')
align(raw);sp=h(1,28)+u(28+4*len(pool)+len(raw),len(pool),0,0x100,28+4*len(pool),0)+u(*offsets)+raw
rm=h(0x180,8)+u(8+4*len(resource_names))+u(*(ids[n] for n in resource_names))
def node(t,ext):return h(t,16)+u(16+len(ext),1,N)+ext
ns=node(0x100,u(ix['android'],ix[uri]));xml=sp+rm+ns
for tag,attrs in tags:
 if tag.startswith('/'):xml+=node(0x103,u(N,ix[tag[1:]]));continue
 attrs=sorted(attrs,key=lambda a:ids.get(a[1],0));at=b''
 for ns,k,v in attrs:
  typ=3 if isinstance(v,str) else 0x12 if isinstance(v,bool) else 0x10
  value=ix[v] if typ==3 else (N if v is True else int(v))
  at+=u(ix[ns] if ns else N,ix[k],value if typ==3 else N)+h(8)+bytes([0,typ])+u(value)
 xml+=node(0x102,u(N,ix[tag])+h(20,20,len(attrs),0,0,0)+at)
xml+=node(0x101,u(ix['android'],ix[uri]));xml=h(3,8)+u(8+len(xml))+xml
# APK: store files, align each data offset to 4.
page=(P/'index.html').read_text();assert 'function lanAddress(input)' in page
buf=io.BytesIO()
with zipfile.ZipFile(buf,'w') as z:
 for name,content in [('AndroidManifest.xml',xml),('classes.dex',dex),('assets/index.html',page.encode())]:
  info=zipfile.ZipInfo(name);info.compress_type=zipfile.ZIP_STORED
  padlen=(-(buf.tell()+30+len(name)+4))%4
  info.extra=h(0xd935,padlen)+b'\0'*padlen
  z.writestr(info,content)
unsigned=buf.getvalue();e=unsigned.rfind(b'PK\x05\x06');central=S.unpack_from('<I',unsigned,e+16)[0]
def digest(sections):
 d=[]
 for section in sections:
  for i in range(0,len(section),1024*1024):
   c=section[i:i+1024*1024];d.append(H.sha256(b'\xa5'+u(len(c))+c).digest())
 return H.sha256(b'\x5a'+u(len(d))+b''.join(d)).digest()
d=digest([unsigned[:central],unsigned[central:e],unsigned[e:]])
keypath=KEYDIR/'private-key.pem';certpath=KEYDIR/'private-cert.der'
# Never regenerate an evaluation key on a fresh executor: doing so makes
# Android reject the update and may prompt players to erase their saves.
expected_cert='64c6e5f8cc3cb0c069d54f775155ca98869128d91b96df271a43774b730bf8c4'
if not keypath.is_file() or not certpath.is_file():
 raise SystemExit('Chave original ausente: configure RENASCER_SIGNING_DIR. Nenhuma chave nova foi criada.')
cert=x509.load_der_x509_certificate(certpath.read_bytes())
if H.sha256(cert.public_bytes(ser.Encoding.DER)).hexdigest()!=expected_cert:
 raise SystemExit('Certificado incompatível com as avaliações 0.45–0.48: APK não gerado.')
key=ser.load_pem_private_key(keypath.read_bytes(),None)
if key.public_key().public_bytes(ser.Encoding.DER,ser.PublicFormat.SubjectPublicKeyInfo)!=cert.public_key().public_bytes(ser.Encoding.DER,ser.PublicFormat.SubjectPublicKeyInfo):
 raise SystemExit('Chave e certificado não correspondem.')
certbytes=cert.public_bytes(ser.Encoding.DER);pub=key.public_key().public_bytes(ser.Encoding.DER,ser.PublicFormat.SubjectPublicKeyInfo);alg=0x103
signed=lp(lp(u(alg)+lp(d)))+lp(lp(certbytes))+lp(b'')
sig=key.sign(signed,padding.PKCS1v15(),hashes.SHA256());v2=lp(lp(lp(signed)+lp(lp(u(alg)+lp(sig)))+lp(pub)))
pair=S.pack('<Q',len(v2)+4)+u(0x7109871a)+v2
size=len(pair)+24;block=S.pack('<Q',size)+pair+S.pack('<Q',size)+b'APK Sig Block 42'
end=bytearray(unsigned[e:]);end[16:20]=u(central+len(block));apk=unsigned[:central]+block+unsigned[central:e]+end
out=OUT/'RENASCER-Android-0.53.apk';out.write_bytes(apk)
# Independent signature checks of final archive and manifest/dex structure.
ed=apk.rfind(b'PK\x05\x06');cd2=S.unpack_from('<I',apk,ed+16)[0];bs=S.unpack_from('<Q',apk,cd2-24)[0];st=cd2-bs-8;assert st==central and apk[cd2-16:cd2]==b'APK Sig Block 42'
fixed=bytearray(apk[ed:]);fixed[16:20]=u(st);assert digest([apk[:st],apk[cd2:ed],fixed])==d
cert.public_key().verify(sig,signed,padding.PKCS1v15(),hashes.SHA256())
with zipfile.ZipFile(out) as z:
 assert z.testzip() is None and z.namelist()==['AndroidManifest.xml','classes.dex','assets/index.html']
 q=z.read('classes.dex');assert q[12:32]==H.sha1(q[32:]).digest() and S.unpack_from('<I',q,8)[0]==zlib.adler32(q[12:])&0xffffffff
 assert z.read('AndroidManifest.xml')[:4]==h(3,8)
print(out, len(apk), 'SHA256',H.sha256(apk).hexdigest(), 'cert SHA256',H.sha256(certbytes).hexdigest())
