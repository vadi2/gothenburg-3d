python3 -c "
from PIL import Image
import sys
D='/tmp/claude-0/s/356840402887/scratchpad/ren3/'
o=Image.new('RGB',(2000,2250))
for k in range(6):o.paste(Image.open(D+f'$1{k+1}.png').convert('RGB').point(lambda v:min(255,int((v/255)**.55*255))),(k%2*1000,k//2*750))
o.save(D+'$1.png')"
