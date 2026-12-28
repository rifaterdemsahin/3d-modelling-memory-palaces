(() => {
  const panel=document.querySelector('#references');
  const words=['Compass','Lantern','Telescope','Hourglass','Teapot','Violin','Key'];
  const el=(tag,text)=>{
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    return node;
  };
  const title=el('h2','🎬 Higgsfield regeneration guide');
  const nav=el('div');
  nav.className='kit-links';
  for(const [text,href] of [['Character sheet','higgsfield/character-sheet.html'],['↓ All 25 images & prompts','higgsfield-kit.zip'],['↓ Higgsfield prompts','higgsfield/Higgsfield.txt'],['↓ Google Flow fixes','higgsfield/Flow-replacements.txt']]){
    const link=el('a',text);
    link.href=href;
    if(text.startsWith('↓')) link.download='';
    nav.append(link);
  }
  const cast=el('div');
  cast.className='cast-images';
  ['Girl · Face','Wolf · Face','Costume & light','Scale & escape'].forEach((s,i)=>{
    const link=el('a'),pic=el('img');
    pic.src=link.href='higgsfield/character-'+(i+1)+'.jpg';
    pic.alt=s;pic.loading='lazy';
    link.append(pic,el('span',s));cast.append(link);
  });
  const pick=el('select'),copy=el('button','Copy shot prompt'),msg=el('output');
  pick.setAttribute('aria-label','Choose a shot');
  const area=el('textarea');
  area.setAttribute('aria-label','Higgsfield prompt');
  area.rows=10;area.readOnly=true;
  const frames=el('div');
  frames.className='frame-pair';
  words.forEach((word,i)=>pick.add(new Option((i+1)+' · '+word,i)));
  const controls=el('div');
  controls.className='kit-links';
  controls.append(pick,copy,msg);
  panel.append(title,el('p','Choose a scene. Use its first and last images as the frame pair, and the middle image to check the action. Copy one prompt at a time. The character sheet contains all seven sequences.'),nav,cast,controls,frames,area);
  const prompts=[
  "The Wolf & the Girl • Continuity sheet\nOne 16:9 full-bleed comic shot per pair. Match the two numbered frame references exactly in order. Use fine engraved black lines, warm amber highlights, dark teal shadows, halftone shading and restrained parallax. Keep the girl's face, freckles, brown skin, two long black braids, vermilion hood and cape, cream blouse, brown trousers, cross-body leather satchel and ochre boots consistent. The same giant charcoal wolf has amber eyes, a dark nose, one head and one continuous jaw. His teeth frame the cottage like an arch. Keep wolf paws and limbs outside the mouth. Preserve the girl's natural hands and arms. Keep one glowing focus at a time. No second face, extra fingers, added props, lettering, captions, emblems or cuts. Keep this a playful, bloodless escape.\nUse a four-second shot at 24 fps for each pair. The girl's English voice is quick, clear and brave. Let the action be visible before the next clue. Keep effects below the voice, no score. For picture-only replacements keep the existing sound separately. Add black cards, male narration and emojis in the edit.\n\n01-compass-start.jpg → 01-compass-end.jpg\nTrack backward through the open doorway as the girl outruns the wolf. Tilt to the brass compass on the walnut hall table. Her fingers close over it as his single jaw surrounds the room. Boots, door thump, brass click.\nGirl — “A wolf at my heels! The compass! I grab it.”",
  "The Wolf & the Girl • Continuity sheet\nOne 16:9 full-bleed comic shot per pair. Match the two numbered frame references exactly in order. Use fine engraved black lines, warm amber highlights, dark teal shadows, halftone shading and restrained parallax. Keep the girl's face, freckles, brown skin, two long black braids, vermilion hood and cape, cream blouse, brown trousers, cross-body leather satchel and ochre boots consistent. The same giant charcoal wolf has amber eyes, a dark nose, one head and one continuous jaw. His teeth frame the cottage like an arch. Keep wolf paws and limbs outside the mouth. Preserve the girl's natural hands and arms. Keep one glowing focus at a time. No second face, extra fingers, added props, lettering, captions, emblems or cuts. Keep this a playful, bloodless escape.\nUse a four-second shot at 24 fps for each pair. The girl's English voice is quick, clear and brave. Let the action be visible before the next clue. Keep effects below the voice, no score. For picture-only replacements keep the existing sound separately. Add black cards, male narration and emojis in the edit.\n\n02-lantern-start.jpg → 02-lantern-end.jpg\nStart in darkness on the tiny wick at the stone hearth. She reaches down and raises the lantern. Warm light spreads to the north window. Wick sputter and handle creak.\nGirl — “Darkness. A lantern by my boot. I lift it.”",
  "The Wolf & the Girl • Continuity sheet\nOne 16:9 full-bleed comic shot per pair. Match the two numbered frame references exactly in order. Use fine engraved black lines, warm amber highlights, dark teal shadows, halftone shading and restrained parallax. Keep the girl's face, freckles, brown skin, two long black braids, vermilion hood and cape, cream blouse, brown trousers, cross-body leather satchel and ochre boots consistent. The same giant charcoal wolf has amber eyes, a dark nose, one head and one continuous jaw. His teeth frame the cottage like an arch. Keep wolf paws and limbs outside the mouth. Preserve the girl's natural hands and arms. Keep one glowing focus at a time. No second face, extra fingers, added props, lettering, captions, emblems or cuts. Keep this a playful, bloodless escape.\nUse a four-second shot at 24 fps for each pair. The girl's English voice is quick, clear and brave. Let the action be visible before the next clue. Keep effects below the voice, no score. For picture-only replacements keep the existing sound separately. Add black cards, male narration and emojis in the edit.\n\n03-telescope-start.jpg → 03-telescope-end.jpg\nStart wide at the north window. The girl discovers the brass telescope on its tripod, braces it, then leans into the eyepiece. Push toward the round lens. Only then reveal the upright hourglass inside the lens. Hold it for the last half second. Never pull her away from the eyepiece. No wolf feet at the bottom left. Brass focusing click, soft falling sand.\nGirl — “A telescope! A way out? I look closer.”",
  "The Wolf & the Girl • Continuity sheet\nOne 16:9 full-bleed comic shot per pair. Match the two numbered frame references exactly in order. Use fine engraved black lines, warm amber highlights, dark teal shadows, halftone shading and restrained parallax. Keep the girl's face, freckles, brown skin, two long black braids, vermilion hood and cape, cream blouse, brown trousers, cross-body leather satchel and ochre boots consistent. The same giant charcoal wolf has amber eyes, a dark nose, one head and one continuous jaw. His teeth frame the cottage like an arch. Keep wolf paws and limbs outside the mouth. Preserve the girl's natural hands and arms. Keep one glowing focus at a time. No second face, extra fingers, added props, lettering, captions, emblems or cuts. Keep this a playful, bloodless escape.\nUse a four-second shot at 24 fps for each pair. The girl's English voice is quick, clear and brave. Let the action be visible before the next clue. Keep effects below the voice, no score. For picture-only replacements keep the existing sound separately. Add black cards, male narration and emojis in the edit.\n\n04-hourglass-start.jpg → 04-hourglass-end.jpg\nCut from the circular view to the matching hourglass on the oak dining table. She rushes forward, watches the last few grains fall, then takes a breath. Footsteps slow, sand hisses.\nGirl — “I race to the hourglass. Almost empty.”",
  "The Wolf & the Girl • Continuity sheet\nOne 16:9 full-bleed comic shot per pair. Match the two numbered frame references exactly in order. Use fine engraved black lines, warm amber highlights, dark teal shadows, halftone shading and restrained parallax. Keep the girl's face, freckles, brown skin, two long black braids, vermilion hood and cape, cream blouse, brown trousers, cross-body leather satchel and ochre boots consistent. The same giant charcoal wolf has amber eyes, a dark nose, one head and one continuous jaw. His teeth frame the cottage like an arch. Keep wolf paws and limbs outside the mouth. Preserve the girl's natural hands and arms. Keep one glowing focus at a time. No second face, extra fingers, added props, lettering, captions, emblems or cuts. Keep this a playful, bloodless escape.\nUse a four-second shot at 24 fps for each pair. The girl's English voice is quick, clear and brave. Let the action be visible before the next clue. Keep effects below the voice, no score. For picture-only replacements keep the existing sound separately. Add black cards, male narration and emojis in the edit.\n\n05-teapot-start.jpg → 05-teapot-end.jpg\nAt the marble kitchen island she pours tea into one cup, sets the copper teapot down, then sips and thinks. Frame her and the island tightly. Keep the wolf’s forelegs and paws out of the room. Pour, porcelain tap, sip.\nGirl — “I smile and pour from the teapot. One sip.”",
  "The Wolf & the Girl • Continuity sheet\nOne 16:9 full-bleed comic shot per pair. Match the two numbered frame references exactly in order. Use fine engraved black lines, warm amber highlights, dark teal shadows, halftone shading and restrained parallax. Keep the girl's face, freckles, brown skin, two long black braids, vermilion hood and cape, cream blouse, brown trousers, cross-body leather satchel and ochre boots consistent. The same giant charcoal wolf has amber eyes, a dark nose, one head and one continuous jaw. His teeth frame the cottage like an arch. Keep wolf paws and limbs outside the mouth. Preserve the girl's natural hands and arms. Keep one glowing focus at a time. No second face, extra fingers, added props, lettering, captions, emblems or cuts. Keep this a playful, bloodless escape.\nUse a four-second shot at 24 fps for each pair. The girl's English voice is quick, clear and brave. Let the action be visible before the next clue. Keep effects below the voice, no score. For picture-only replacements keep the existing sound separately. Add black cards, male narration and emojis in the edit.\n\n06-violin-start.jpg → 06-violin-end.jpg\nBegin with the seated girl noticing the untouched violin by the bookshelf. She reaches for it, lifts it under her chin, then bows a single sustained note. End with the bow touching the strings as gold vibrations curl toward the wolf’s nose. Never start with her playing or end with the instrument back on the shelf.\nGirl — “A violin! If I must go…”",
  "The Wolf & the Girl • Continuity sheet\nOne 16:9 full-bleed comic shot per pair. Match the two numbered frame references exactly in order. Use fine engraved black lines, warm amber highlights, dark teal shadows, halftone shading and restrained parallax. Keep the girl's face, freckles, brown skin, two long black braids, vermilion hood and cape, cream blouse, brown trousers, cross-body leather satchel and ochre boots consistent. The same giant charcoal wolf has amber eyes, a dark nose, one head and one continuous jaw. His teeth frame the cottage like an arch. Keep wolf paws and limbs outside the mouth. Preserve the girl's natural hands and arms. Keep one glowing focus at a time. No second face, extra fingers, added props, lettering, captions, emblems or cuts. Keep this a playful, bloodless escape.\nUse a four-second shot at 24 fps for each pair. The girl's English voice is quick, clear and brave. Let the action be visible before the next clue. Keep effects below the voice, no score. For picture-only replacements keep the existing sound separately. Add black cards, male narration and emojis in the edit.\n\n07-key-start.jpg → 07-key-end.jpg\nAbove the study desk the vibrating violin becomes one golden key. The tickled wolf gives a comic puff, sending the girl safely onto moonlit grass. End with her smiling, key in hand. Single wolf muzzle, no liquid. Key chime, puff of air, soft landing.\nGirl — “My violin becomes a key! It tickles him!”"
];
  function change(){
    const i=pick.selectedIndex;
    area.value=prompts[i];
    msg.textContent='';
    frames.replaceChildren();
    for(const edge of ['start','middle','end']){
      const link=el('a'),pic=el('img');
      const file='0'+(i+1)+'-'+words[i].toLowerCase()+'-'+edge+'.jpg';
      pic.src=link.href='higgsfield/'+file;
      pic.alt=words[i]+' '+edge;pic.loading='lazy';link.download=file;
      link.append(pic,el('span','↓ '+edge));
      frames.append(link);
    }
  }
  pick.onchange=change;change();
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(area.value);msg.textContent='Copied ✓';}
    catch{area.select();msg.textContent='Press ⌘C or Ctrl+C to copy';}
  };
})();
