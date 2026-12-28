from pathlib import Path
from html import escape
import json,math,wave,subprocess
titles=['Remember seven words','Compass','Lantern','Telescope','Hourglass','Teapot','Violin','Key','Can you recall all seven?']
places=['The Wolf & the Girl','Entrance · Walnut console','Fireplace · Stone hearth','North window · Tripod','Dining room · Oak table','Kitchen · Marble island','Reading alcove · Bookshelf','Study · Writing desk','Your turn']
parts=['''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>The Wolf &amp; the Girl · Guided edition</title>
<script src="assets/gsap.min.js"></script>
<style>
*{margin:0;box-sizing:border-box}
body,#story{background:#000;color:#fff}
#story{width:854px;height:480px;position:relative;overflow:hidden}
video,section{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
section{background:#000;display:grid;place-items:center;text-align:center}
.card{width:710px}
.label{font:600 16px/1.4 Inter,sans-serif;letter-spacing:3px;text-transform:uppercase}
h1{font:normal 76px/1.12 "EB Garamond",serif;letter-spacing:-1px;margin:10px 0 12px}
.bookend h1{font-size:59px}
.rule{height:2px;width:65px;background:white;margin:0 auto 22px}
p{font:400 25px/1.35 Inter,sans-serif;text-wrap:balance;max-width:650px;margin:auto}
</style></head><body>
<main id="story" data-composition-id="story" data-width="854" data-height="480" data-start="0" data-duration="TOTAL">''']
def sec(fr):return f'{fr/24:.6f}'
chapters=[]
frame=0
js=[]
for i,line in enumerate(Path('lines.txt').read_text().splitlines()):
 with wave.open(f'assets/voice-{i}.wav') as f:duration=f.getnframes()/f.getframerate()
 length=math.ceil((duration+(.95 if i!=8 else 2.25))*24)
 chapter=0<i<8
 label=(f'{i:02} / 07  ·  ' if chapter else '')+places[i]
 chapters.append(dict(number=i,title=titles[i],place=places[i],line=line,start=frame,scene=frame+length if chapter else None))
 css='clip' if chapter else 'clip bookend'
 parts.append(f'''<section id="title-{i}" class="{css}" data-track-index="1" data-track-kind="graphics" data-start="{sec(frame)}" data-duration="{sec(length)}">
 <div class="card"><div class="label">{escape(label)}</div><h1>{escape(titles[i])}</h1><div class="rule"></div><p>{escape(line)}</p></div>
</section>
<audio class="clip" id="voice-{i}" src="assets/narrator-{i}.wav" data-track-index="2" data-start="{sec(frame+8)}" data-duration="{duration:.6f}"></audio>''')
 js.append(f"tl.from('#title-{i} .card',{{opacity:0,duration:0.24}}, {sec(frame)}).to('#title-{i} .card',{{opacity:0,duration:0.21}}, {sec(frame+length-5)});")
 frame+=length
 if chapter:
  parts.append(f'''<video class="clip" id="scene-{i}" data-track-index="0" data-start="{sec(frame)}" data-duration="4" src="assets/0{i}.mp4" muted playsinline preload="auto"></video>
<audio class="clip" id="girl-{i}" data-track-index="3" data-start="{sec(frame)}" data-duration="4" src="assets/girl-{i}.wav"></audio>''')
  frame+=96
parts+=['</main><script>','window.__timelines=window.__timelines||{};','const tl=gsap.timeline({paused:true});',*js,'window.__timelines.story=tl;</script></body></html>']
Path('index.html').write_text('\n'.join(parts).replace('TOTAL',sec(frame)))
Path('chapters.json').write_text(json.dumps(dict(frames=frame,chapters=chapters),indent=2,ensure_ascii=False))
meta=[';FFMETADATA1']
for j,c in enumerate(chapters):
 end=chapters[j+1]['start'] if j<8 else frame
 meta+=['[CHAPTER]','TIMEBASE=1/24','START='+str(c['start']),'END='+str(end),'title='+(f"{j:02} · " if 0<j<8 else '')+c['title']]
Path('markers.txt').write_text('\n'.join(meta)+'\n')
print(frame,sec(frame))
def sound(source,filters,name):
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i','assets/'+source,'-vn','-af',filters,'-ar','48000','-ac','2','assets/'+name+'.wav'],check=True)
for i in range(9):
 sound(f'voice-{i}.wav','pan=stereo|c0=c0|c1=c0,loudnorm=I=-17:TP=-2:LRA=7',f'narrator-{i}')
 if 0<i<8:
  end={2:3.53,4:3.27,5:3.43,6:2.95,7:3.44}.get(i,4)
  fade=.02 if end==4 else .12
  sound(f'0{i}.mp4',f'atrim=0:4,afade=t=out:st={end-fade}:d={fade},loudnorm=I=-17:TP=-2:LRA=7',f'girl-{i}')
