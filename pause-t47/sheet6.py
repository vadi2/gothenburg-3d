import sys
from PIL import Image
p=sys.argv[1];o=Image.new('RGB',(1800,1590))
for i in range(6):
    m=Image.open(f'shots/{p}_{i+1}.png').convert('RGB');m.thumbnail((900,525));o.paste(m,(i%2*900,i//2*530))
o.save(f'shots/{p}s.png')
