(() => {
  const roster = {
    thunder: { name: 'Lôi Đình', armor: '#3167b7', trim: '#54defb', core: '#defcff', width: 1 },
    ember: { name: 'Hỏa Vệ', armor: '#872c38', trim: '#ff913d', core: '#ffe8a3', width: 1.19 },
    frost: { name: 'Băng Ảnh', armor: '#555798', trim: '#b7b5fc', core: '#e5f7ff', width: .84 },
    jade: { name: 'Ngọc Vệ', armor: '#187461', trim: '#e3b96e', core: '#acffce', width: 1.09 },
  };
  const atlas = new Image();
  const awaitingAtlas=new Set();
  const frames={
    thunder:[93,0,468,622],
    ember:[692,7,526,614],
    frost:[80,625,477,629],
    jade:[699,625,530,629],
  };
  atlas.addEventListener('load',()=>{
    for (const canvas of awaitingAtlas) {
      if (canvas.isConnected) paint(canvas);
    }
    awaitingAtlas.clear();
  });
  atlas.addEventListener('error',()=>awaitingAtlas.clear());
  atlas.src=window.ARENA_INLINE_ATLAS || 'fighters.png';

  const steel = '#364361';
  const dark = '#141b30';
  const silver = '#90abc5';
  // Outlines lie in the local XY plane. Three depth rings form beveled armor.
  const plate = [[-.38,-.5],[.38,-.5],[.5,-.25],[.45,.34],[.25,.5],[-.25,.5],[-.45,.34],[-.5,-.25]];
  const breast = [[-.24,-.5],[.24,-.5],[.5,.13],[.42,.36],[.18,.5],[-.18,.5],[-.42,.36],[-.5,.13]];
  const helmet = [[-.24,-.5],[.24,-.5],[.39,-.26],[.5,.05],[.37,.38],[.16,.5],[-.16,.5],[-.37,.38],[-.5,.05],[-.39,-.26]];
  const kite = [[0,-.5],[.5,.12],[.39,.43],[0,.5],[-.39,.43],[-.5,.12]];
  const diamond = [[0,-.5],[.5,0],[0,.5],[-.5,0]];
  const gem = [[-.22,-.5],[.22,-.5],[.5,.08],[.23,.5],[-.23,.5],[-.5,.08]];
  const blade = [[-.38,-.5],[.38,-.5],[.5,.24],[.04,.5],[-.4,.27]];
  const bolt = [[-.46,-.5],[-.13,-.08],[-.47,-.08],[.04,.5],[.5,.5],[.16,.12],[.49,.12]];

  function paint(canvas, swing = 0) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const model = canvas.dataset.model;
    const { armor, trim, core, width } = roster[model];
    const mirror = canvas.closest('.right') ? -1 : 1;
    if (atlas.complete && atlas.naturalWidth) {
      const [x,y,w,h]=frames[model];
      const height=(model==='ember'?247:270);
      const width=height*w/h;
      ctx.clearRect(0,0,350,310);
      ctx.save();
      ctx.translate(175+mirror*swing*22,291-swing*14);
      ctx.scale(mirror,1);
      ctx.rotate(swing*.20);
      ctx.drawImage(atlas,x,y,w,h,-width/2,-height,width,height);
      ctx.restore();
      return;
    }
    if (!atlas.complete) awaitingAtlas.add(canvas);
    const yaw = .51 + swing*.16;
    const cos = Math.cos(yaw), sin = Math.sin(yaw);
    const faces = [];
    function project([x,y,z]) {
      const xx = x*cos + z*sin;
      const zz = -x*sin + z*cos;
      const yy = y*.99 - zz*.12;
      const depth = y*.12 + zz*.99;
      const scale = 85/(1-depth*.095);
      return [175+mirror*xx*scale,279-yy*scale,depth];
    }
    function face(points, color, light, luminous) {
      const polygon = points.map(project);
      faces.push({polygon,color,light,luminous,depth:polygon.reduce((sum,p)=>sum+p[2],0)/polygon.length});
    }
    function armorPart(outline, x,y,z,w,h,d,color, angle=0, luminous=false) {
      const c=Math.cos(angle), s=Math.sin(angle);
      const ring = (scale, depth) => outline.map(([u,v])=>[
        x+(u*w*c-v*h*s)*scale, y+(u*w*s+v*h*c)*scale, z+depth
      ]);
      const back=ring(.87,-d/2), edge=ring(1,d*.20), front=ring(.78,d/2);
      face(back,color,.40,luminous);
      for (let i=0;i<outline.length;i++) {
        const j=(i+1)%outline.length;
        const [a,b]=edge[i], [e,f]=edge[j];
        const light=.72+.48*(a-e+b-f)/Math.max(.01,Math.hypot(a-e,b-f));
        face([back[i],back[j],edge[j],edge[i]],color,light*.76,luminous);
        face([edge[i],edge[j],front[j],front[i]],color,light,luminous);
      }
      face(front,color,1,luminous);
    }
    const p=armorPart;
    const chestY=1.58+swing*.06;
    const lean=swing*.13;

    // Cloth and silhouette details sit behind the plate armor.
    if (model==='frost' || model==='jade') {
      const color=model==='frost'?'#3a356a':'#23483c';
      face([[-.45,1.93,-.26],[.43,1.89,-.29],[.67+swing*.25,.39,-.55],[-.54,.22,-.42]],color,.8,false);
      face([[-.45,1.93,-.26],[-.54,.22,-.42],[-.79,.45,-.42],[-.55,1.35,-.35]],color,1.25,false);
    }

    for (const side of [-1,1]) {
      const forward=side===1;
      const x=side*(forward?.30:.42)*width+lean;
      const z=forward?.23:-.20;
      const shinAngle=-side*(model==='ember'?.31:.20);
      p(plate,x,.72,z,.36,.52,.38,dark,-side*.30);
      p(kite,x+side*.07,.48,z+.035,.29,.24,.40,steel,-side*.22);
      p(plate,x+side*.15,.29,z,.34,.51,.37,armor,shinAngle);
      p(kite,x+side*.15,.35,z+.206,.18,.36,.067,trim,-side*.21);
      p(plate,x+side*.19,.096,z+.13,.39,.18,.53,steel,-side*.07);
      p(plate,x+side*.19,.06,z+.20,.40,.075,.52,dark,-side*.07);
    }
    p(plate,lean,.98,0,.66*width,.27,.41,dark);
    p(plate,lean,1.045,.249,.59*width,.13,.075,steel);
    p(diamond,lean,1.05,.305,.17,.18,.065,trim,0,true);
    for (const y of [1.14,1.24,1.34]) p(plate,lean,y,.09,.59*width,.14,.42,steel);
    p(breast,lean,chestY,0,.97*width,.70,.57,armor,-swing*.11);
    for (const side of [-1,1]) {
      p(kite,lean+side*.22*width,chestY+.12,.29,.44*width,.29,.15,steel,-side*.56);
      p(blade,lean+side*.23*width,chestY+.13,.38,.065,.29,.046,trim,-side*.87,true);
    }
    p(gem,lean,chestY+.009,.341,.29,.32,.11,dark);
    p(model==='thunder'?bolt:diamond,lean,chestY+.014,.417,.14,.22,.041,core,0,true);

    p(plate,lean,1.96,0,.27,.24,.30,dark);
    p(helmet,lean,2.20,0,.55,.53,.49,armor,-.06);
    p(kite,lean,2.06,.215,.40,.25,.14,steel);
    p(plate,lean,2.22,.263,.46,.126,.07,dark);
    for (const side of [-1,1]) {
      p(blade,lean+side*.113,2.223,.305,.18,.038,.035,core,-side*.16,true);
      p(kite,lean+side*.229,2.13,.134,.125,.23,.22,trim,-side*.43);
    }
    if (model==='thunder') {
      p(bolt,lean,2.46,.128,.23,.37,.1,trim,-.19,true);
    } else if (model==='ember') {
      for (const side of [-1,1]) p(blade,lean+side*.232,2.42,-.03,.19,.39,.23,trim,-side*.49);
    } else if (model==='frost') {
      p(kite,lean,2.38,-.01,.67,.32,.45,armor,.03);
      p(diamond,lean,2.44,.238,.17,.21,.08,core,0,true);
    } else {
      p(kite,lean,2.41,.02,.58,.34,.39,trim);
      p(gem,lean,2.42,.231,.155,.19,.08,core,0,true);
    }

    for (const side of [-1,1]) {
      const weapon=side===1;
      const shoulder=lean+side*.55*width;
      const lift=weapon?swing:0;
      const hand=shoulder+side*.26+lift*.22;
      const handY=weapon?1.25+lift*.44:1.33;
      const handZ=weapon?.36+lift*.27:.49;
      p(plate,shoulder+side*.07,1.53,.012,.25,.43,.32,steel,side*.35);
      p(kite,shoulder,1.75,0,.49*width,.39,.51,armor,side*.33);
      p(blade,shoulder+side*.09,1.86,.09,.28*width,.21,.40,trim,side*.74);
      if (model==='ember') p(blade,shoulder+side*.21,1.83,.07,.24,.37,.37,trim,-side*.71);
      if (model==='frost') p(diamond,shoulder+side*.07,1.88,.21,.21,.36,.16,core,side*.40,true);
      p(plate,(shoulder+hand)/2,handY+.10,handZ-.12,.29,.38,.29,armor,-side*.55-lift*.42);
      p(plate,hand,handY,handZ,.22,.18,.23,dark,-side*.20);
      p(plate,hand,handY+.03,handZ+.11,.15,.09,.04,silver,-side*.20);
      if (!weapon) {
        if (model==='jade') {
          p(kite,hand-.10,handY+.02,handZ+.22,.53,.68,.19,trim,.23);
          p(kite,hand-.10,handY+.03,handZ+.343,.42,.53,.10,armor,.23);
          p(diamond,hand-.10,handY+.05,handZ+.408,.18,.26,.09,core,.23,true);
        }
        if (model==='frost') {
          p(gem,hand-.04,handY+.11,handZ+.15,.20,.49,.15,trim,.29);
          p(gem,hand-.04,handY+.11,handZ+.25,.10,.37,.05,core,.29,true);
        }
        continue;
      }
      const angle=-.32-lift*.96;
      const onWeapon=(shape, along, depth, w,h,d,color, glow=false)=>{
        p(shape,hand-along*Math.sin(angle),handY+along*Math.cos(angle),handZ+depth,w,h,d,color,angle,glow);
      };
      onWeapon(plate,.11,0,.096,.43,.095,steel);
      if (model==='ember') {
        onWeapon(plate,.43,0,.11,.65,.12,trim);
        onWeapon(plate,.76,0,.52,.33,.25,armor);
        onWeapon(plate,.76,.16,.39,.22,.075,trim);
        onWeapon(diamond,.76,.213,.16,.18,.035,core,true);
      } else if (model==='jade') {
        onWeapon(plate,.29,0,.084,1.12,.09,trim);
        onWeapon(blade,.94,0,.38,.48,.09,armor);
        onWeapon(blade,.94,.065,.22,.41,.065,core,true);
      } else {
        onWeapon(plate,.32,0,.35,.10,.15,trim);
        const shape=model==='frost'?gem:blade;
        onWeapon(shape,.68,0,model==='frost'?.36:.25,.68,.12,trim);
        onWeapon(shape,.70,.075,.12,.58,.055,core,true);
      }
    }

    ctx.clearRect(0,0,350,310);
    ctx.save();
    ctx.translate(175,280);
    ctx.scale(1,.23);
    const aura=ctx.createRadialGradient(0,0,9,0,0,97);
    aura.addColorStop(0,'#090d19');
    aura.addColorStop(.73,trim+'75');
    aura.addColorStop(1,trim+'00');
    ctx.fillStyle=aura;
    ctx.fillRect(-100,-100,200,200);
    ctx.restore();

    const swatches = new Map();
    for (const { polygon, light, color, luminous } of faces.sort((a,b)=>a.depth-b.depth)) {
      if (!swatches.has(color)) swatches.set(color,color.slice(1).match(/../g).map(c=>parseInt(c,16)));
      const channels=swatches.get(color);
      const tint=shade=>'rgb('+channels.map(c=>Math.min(255,Math.max(0,Math.round(c*shade)))).join(',')+')';
      ctx.beginPath();
      polygon.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle=tint(luminous?Math.max(.87,light):light);
      ctx.fill();
      ctx.lineWidth=.5;
      ctx.strokeStyle=luminous?color:'#0a10236b';
      ctx.stroke();
    }
  }

  const animations = new WeakMap();
  function attack(canvas, combo) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cancelAnimationFrame(animations.get(canvas));
    const start = performance.now();
    function frame(now) {
      if (!canvas.isConnected) return;
      const progress = Math.min((now-start)/245,1);
      const swing = Math.sin(progress*Math.PI)*(combo?1.10:.83);
      paint(canvas,swing);
      if (progress<1) animations.set(canvas,requestAnimationFrame(frame));
    }
    animations.set(canvas,requestAnimationFrame(frame));
  }
  window.ArenaModels = { roster, paint, attack };
})();
