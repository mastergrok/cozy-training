# Sous-ensembles de la police Huninn (OFL) : a = interface, b = contenu
import subprocess,sys,glob,os,urllib.request
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=os.path.join(R,'assets','Huninn.ttf')
if not os.path.exists(src):urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/ofl/huninn/Huninn-Regular.ttf',src)
ui=''.join(open(f,encoding='utf8').read() for f in glob.glob(R+'/src/**/*.ts*',recursive=True))
co=open(R+'/content/content.json',encoding='utf8').read()
cjk=lambda s:{c for c in s if ord(c)>0x2e80}
base={chr(i) for i in [*range(0x20,0x7f),*range(0xa0,0x100),0x152,0x153,*range(0x2010,0x2027)]}
a=cjk(ui);b=cjk(co)-a
os.makedirs(R+'/src/fonts',exist_ok=True)
def sub(name,chars):
    u=','.join('U+%X'%ord(c) for c in sorted(chars))
    subprocess.run([sys.executable,'-m','fontTools.subset',src,'--unicodes='+u,'--flavor=woff2','--layout-features=*','--no-hinting','--output-file='+R+'/src/fonts/'+name],check=True)
    return os.path.getsize(R+'/src/fonts/'+name)
print(len(a),sub('huninn-a.woff2',a|base),len(b),sub('huninn-b.woff2',b))
rng=lambda s:','.join('U+%X'%ord(c) for c in sorted(s))
css='/*FONTS*/\n@font-face{font-family:Huninn;src:url(./fonts/huninn-a.woff2) format("woff2");font-display:swap;unicode-range:U+20-7E,U+A0-FF,U+152-153,U+2010-2026,'+rng(a)+'}\n@font-face{font-family:Huninn;src:url(./fonts/huninn-b.woff2) format("woff2");font-display:swap;unicode-range:'+rng(b)+'}\n/*END*/'
open(R+'/src/fonts.css','w').write(css)
