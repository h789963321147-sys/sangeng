# 取出用得到的字：python3 tools/font.py 朱雀仿宋.ttf 霞鶩文楷TC.ttf（需要 fonttools、brotli、opencc-python-reimplemented）
import sys,re,os,subprocess,opencc
src=[os.path.abspath(p) for p in sys.argv[1:3]]; os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../src')
t=''.join(open(f,encoding='utf8').read() for f in ('page.html','cards.js','people.js','world.js','game.js','face.js')); cs=opencc.OpenCC('t2s')
han=sorted(set(re.findall(r'[\u3400-\u9fff]',t))|set('紫蓮樺')); m=[(c,cs.convert(c)) for c in han if cs.convert(c)!=c and len(cs.convert(c))==1]+[('著','着')]
open('zh.js','w',encoding='utf8').write("// 簡體對照\nconst ZH=['%s','%s'];\n"%(''.join(a for a,_ in m),''.join(b for _,b in m)))
ch=set(re.sub(r'[\x00-\x1f]','',t))|{b for _,b in m}|set('紫蓮樺，。、；：？！「」『』《》〈〉（）…—／・0123456789０１２３４５６７８９'); open('/tmp/sg.txt','w',encoding='utf8').write(''.join(sorted(ch)))
for s,o in zip(src,('zq','wk')): subprocess.run(['pyftsubset',s,'--text-file=/tmp/sg.txt','--flavor=woff2','--output-file='+o+'.woff2'],check=True); print(o,os.path.getsize(o+'.woff2')//1024,'KB')
