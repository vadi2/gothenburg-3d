S=/tmp/claude-0/s/227322907702/scratchpad; cd $S
for k in "old dold95" "new dnew95"; do set -- $k; DIST=$S/$2 Q='&t=17:30&quality=cinematic' WAIT=300000 node gshotw.mjs $S/c95-$1 $(cat v95c.txt) < /dev/null; done
pyv/bin/python3 -I sheet.py t.png 2 $(cut -d: -f1 v95c.txt | sed 's|.*|c95-old/&.png c95-new/&.png|')
pyv/bin/python3 -I -c "
from PIL import Image
i=Image.open('t.png'); i.thumbnail((1500,99999)); i.convert('RGB').save('qd.jpg')"
