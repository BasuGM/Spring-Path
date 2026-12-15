import re,json,pathlib
s=(pathlib.Path.home()/'Downloads/SpringPath-Overview.md').read_text()
a,b,c,d=re.split('## Appendix [BCD] —',s)
phases=[];tasks=[];skills=[];projects=[];claims=[]
for part in a.split('### Phase ')[1:]:
 id,name,date,goal=re.match(r'(\d): (.*?) — (.*?)\n\n(.*?) \*\*',part).groups()
 phases.append(dict(id=id,name=name,date=date,goal=goal))
 for fields in re.findall(r'\*\*(T\d+) — (.*?)\*\* \((.*?) · (\d+)h · (.*?)\)\n\n- Action: (.*?)\n- Definition of done: (.*)',part):
  task=dict(zip('id name track hours type action criteria'.split(),fields))
  tasks.append(dict(task,phase=id)|{'hours':int(task['hours'])})
for part in b.split('### ')[1:]:
 for name in re.findall('^- (.*)',part,re.M):
  skills.append(dict(track=part.splitlines()[0],name=name,id='S%02d'%(len(skills)+1)))
for part in c.split('### ')[1:]:
 name,goal=part.splitlines()[0].split(' — ')
 stack,flow,ids=re.findall(r':\*\* (.*)',part)
 projects.append(dict(name=name,goal=goal,stack=stack,flow=flow.split(' → '),targets=re.findall('^- (.*)',part,re.M),ids=re.findall(r'T\d+',ids)))
for id,name,type,target,path,ids in re.findall(r'\*\*(C\d+) — (.*?)\*\* \((.*?)\)\n\n- Aspirational target: (.*?)\n- Evidence path: (.*?)\n- Linked tasks: (.*)',d):
 claims.append(dict(id=id,name=name,type=type,target=target,path=path,ids=re.findall(r'T\d+',ids)))
print(list(map(len,[tasks,skills,projects,claims])))
json.dump(dict(phases=phases,tasks=tasks,skills=skills,projects=projects,claims=claims),open('lib/content.json','w'),ensure_ascii=False,indent=2)
