from PIL import Image,ImageDraw
for mode in ['fresh','sample']:
 for theme in ['light','dark']:
  sheet=Image.new('RGB',(1200,1440),'#888')
  for i,name in enumerate(['overview','roadmap','skills','projects','evidence']):
   for j,w in enumerate([375,430,768,1280,1440,1920]):
    img=Image.open(f'qa/screens/{mode}-{name}-{w}-{theme}.png')
    img=img.crop((0,0,w,min(img.height,round(w*1.15))))
    img.thumbnail((198,262))
    sheet.paste(img,(200*j,288*i+20))
    ImageDraw.Draw(sheet).text((200*j,288*i),f'{name} {w}')
  sheet.save(f'qa/{mode}-{theme}.jpg',quality=90)
