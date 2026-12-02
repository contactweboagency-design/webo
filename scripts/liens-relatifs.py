"""Rend tous les liens du build Astro relatifs (/projets/x -> ../projets/x.html).

Permet de publier dist/ sous n'importe quelle adresse (GitHub Pages, artefact) sans réglage de base.
Usage : python3 scripts/liens-relatifs.py dist [--sans-videos]
"""
import os,re,sys,html
root=sys.argv[1]
# --sans-videos : remplace les iframes YouTube/Instagram par des liens (pour un artefact Claude).
REMPLACER_VIDEOS='--sans-videos' in sys.argv
pages=set()
for dp,_,fs in os.walk(root):
  for f in fs:
    if f.endswith('.html'): pages.add(os.path.relpath(os.path.join(dp,f),root))
def target(p):
  path,_,frag=p.partition('#')
  path=path.lstrip('/')
  if path=='' : t='index.html'
  elif os.path.exists(os.path.join(root,path)) and not os.path.isdir(os.path.join(root,path)): t=path
  elif path+'.html' in pages: t=path+'.html'
  elif path.rstrip('/')+'/index.html' in pages: t=path.rstrip('/')+'/index.html'
  else: t=path
  return t+('#'+frag if frag else '')
def vid(m):
  src=m.group(1)
  if 'youtube' in src:
    i=re.search(r'embed/([\w-]+)',src).group(1); u=f'https://www.youtube.com/watch?v={i}'; l='Regarder la vidéo sur YouTube ↗'
  elif 'instagram' in src:
    i=re.search(r'/p/([\w-]+)',src).group(1); u=f'https://www.instagram.com/reel/{i}/'; l='Voir le réel sur Instagram ↗'
  else: return m.group(0)
  return f'<a href="{u}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-height:220px;background:#141210;color:#F4EFE6;font-weight:600;font-size:18px;text-align:center;padding:24px;text-decoration:none">▶&nbsp; {l}</a>'
for rel in pages:
  fp=os.path.join(root,rel); d=rel.count('/'); pre='../'*d
  s=open(fp,encoding='utf-8').read()
  if REMPLACER_VIDEOS: s=re.sub(r'<iframe[^>]*\ssrc="([^"]+)"[^>]*>\s*</iframe>',vid,s)
  def fix(u): return pre+target(u)
  s=re.sub(r'(\s(?:href|src|action|poster|content)=")(/(?!/)[^"]*)"',lambda m:m.group(1)+fix(m.group(2))+'"',s)
  s=re.sub(r'(content="\d+;url=)(/(?!/)[^"]*)"',lambda m:m.group(1)+fix(m.group(2))+'"',s)
  s=re.sub(r'(\ssrcset=")([^"]+)"',lambda m:m.group(1)+', '.join(((pre+x.strip()[1:]) if x.strip().startswith('/') and not x.strip().startswith('//') else x.strip()) for x in m.group(2).split(','))+'"',s)
  s=re.sub(r'url\((["\']?)/(?!/)',lambda m:'url('+m.group(1)+pre,s)
  open(fp,'w',encoding='utf-8').write(s)
for dp,_,fs in os.walk(os.path.join(root,'_astro')):
  for f in fs:
    if f.endswith('.css'):
      fp=os.path.join(dp,f); s=open(fp).read(); s=re.sub(r'url\((["\']?)/_astro/',r'url(\1',s); s=re.sub(r'url\((["\']?)/(?!/)',r'url(\1../',s); open(fp,'w').write(s)
