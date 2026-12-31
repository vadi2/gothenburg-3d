import json,sys
from PIL import Image
f,p,o=sys.argv[1:]; V=json.load(open(f)); im=Image.new('RGB',(1920,(len(V)+1)//2*540))
for i,v in enumerate(V): im.paste(Image.open(p+v['name']+'.png').convert('RGB').resize((960,540)),(i%2*960,i//2*540))
im.save(o)
