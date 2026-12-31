import sys; from PIL import Image
n=sys.argv[2:]; o=Image.new('RGB',(1920,360*((len(n)+2)//3)))
for i,f in enumerate(n): o.paste(Image.open(f'{sys.argv[1]}{f}.jpg').resize((640,360)),((i%3)*640,i//3*360))
o.save(sys.argv[1]+'sheet.jpg')
