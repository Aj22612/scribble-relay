/* Sunset Hoops • directionally illustrated Squad Arcade heads.
 * The profile string and original frontal art use the wardrobe's 224-unit
 * registration. Additional poses have independent skull, jaw & eye landmarks.
 * Contact points stay on the skeleton even with tall hats and medals. */
((root)=>{
  'use strict';
  const names=['Dog','Cat','Fox','Panda','Frog','Monkey','Lion','Tiger','Koala','Pig','Octopus','Unicorn','Penguin','Dinosaur','Bee','Owl'];
  const legacy=['🐶','🐱','🦊','🐼','🐸','🐵','🦁','🐯','🐨','🐷','🐙','🦄','🐧','🦖','🐝','🦉'];
  const fur=[
    ['ffe6a0','e89b40','994b21'],['ffd581','ff9a2a','af4521'],
    ['ffbd69','ef631b','a63513'],['fff5df','f2d7b0','3c3446'],
    ['eeff7c','b0d22d','568c2b'],['ffbc77','bf682c','732f21'],
    ['ffe071','ffb332','b15a1d'],['ffd566','ff9222','bd4d16'],
    ['fff0d8','c4b2ae','796678'],['ffe1c5','ffaba3','bf6061'],
    ['f594ec','c655cb','752d95'],['fffdf1','fff0d7','d3a19e'],
    ['5f659b','344071','191932'],['e4fa66','92bc28','376a29'],
    ['fff26b','ffc124','9b501c'],['ffbf76','c4631d','7d3419'],
    ['ffe989','ffb422','ac540d'],['ffb55c','ef5724','982b15'],
    ['fffef0','f2e1be','b28158'],['ffe178','fb8923','af460f'],
    ['ffe091','f4a02c','99451a'],['ffe384','e9a134','9b441b'],
    ['f1b678','b65f35','622b24'],['fffefb','e9f1f4','8793ad'],
    ['898095','534750','282131'],['fff9e9','fff0ce','342d3f'],
    ['fffefa','efe4df','b990b5'],['ffe6b2','e7a058','834325'],
    ['fff9ec','c6bec3','645d6a'],['ffd682','d48a2c','793916'],
    ['e6a05f','904729','422128'],['ffdd9a','b9501b','632729'],
    ['fffdf1','f8ecdc','47303a'],['636176','353142','181725'],
    ['ffedc8','af907d','544243'],['d3c6b9','968780','514456'],
    ['faf1de','989399','453e4f'],['bc7a47','69311b','351f22'],
    ['fffdf4','f8ebe0','28222c'],['ffe483','f6af27','915219'],
    ['ffbf93','ff7664','a62040']
  ].map(([light,mid,dark])=>({light:'#'+light,mid:'#'+mid,dark:'#'+dark}));
  // The roster selects the species. Only validated equipment is transplanted
  // from the profile. This is also idempotent on an already dressed teammate.
  const roster=['cheetah','fox','goat','tiger','lion','giraffe','stag','bear','gorilla','panda',
    'unicorn','bulldog','rabbit','jaguar','bison','hawk','eagle','panther','lynx','elephant',
    'wolf','boar','crane','leopard','flamingo'];
  const codes='0123456789abcdefghijklmnopqrstuvwxyzABCDE';
  const valid=s=>typeof s==='string'&&/^sa[0-9a-zA-E][0-9a-s][0-9a-l]{2}$/.test(s);
  function species(s){return valid(s)?codes.indexOf(s[2]):Math.max(0,legacy.indexOf(s))}
  function forPlayer(animal,look){
    const idx=roster.indexOf(animal);
    if(idx<0)return valid(look)?look:'sa'+codes[species(look)]+'000';
    return 'sa'+codes[16+idx]+(valid(look)?look.slice(3):'000');
  }
  function palette(s){return fur[species(s)]}
  const read=s=>valid(s)?[species(s),...[...s.slice(3)].map(c=>parseInt(c,36))]:[species(s),0,0,0];
  // Landmarks are measured on the 224px animal drawings. The temple line,
  // eyes, and jaw can point different ways on the same three-quarter face.
  // crown x,y,span,angle | bridge x,y,lens separation,angle | jaw x,y,span,angle
  const fit=[
    [121,58,139,-8, 132,96,48,-10, 124,182,152,-4], // dog
    [116,69,144,1, 120,112,70,3, 112,193,158,0], // cat
    [119,71,140,-6, 128,126,66,-4, 121,190,149,6], // fox
    [113,69,152,1, 115,103,57,2, 110,199,165,0], // panda
    [111,36,136,1, 120,73,69,1, 114,191,161,-1], // frog
    [117,65,137,5, 118,111,51,4, 117,192,135,1], // monkey
    [111,54,130,6, 128,87,52,4, 122,175,149,3], // lion
    [112,51,145,-3, 119,86,72,-3, 115,189,161,-2], // tiger
    [113,83,124,-4, 125,119,64,-4, 115,196,155,-2], // koala
    [114,66,139,-8, 115,101,61,-9, 118,197,162,-2], // pig
    [102,61,139,-6, 112,95,63,-6, 112,186,159,0], // octopus
    [104,57,139,8, 116,118,66,6, 106,186,138,8], // unicorn
    [114,70,150,-2, 123,119,76,-2, 114,195,168,-1], // penguin
    [91,36,122,10, 114,65,70,7, 108,193,136,10], // dinosaur
    [112,71,117,0, 111,110,60,1, 111,189,135,0], // bee
    [111,63,139,0, 115,113,76,1, 112,195,150,1] // owl
  ];
  // The animal cards use their own landmarks. Units are a 224-square face.
  // Columns are brim centre and width, eye centre and span, collar centre
  // and width, headphone top and span. Keep the mount between horns/ears.
  const starFit=[
    [112,54,153, 112,106,78, 112,193,162, 15,225], // cheetah
    [112,74,139, 112,127,63, 112,192,149, 43,205],
    [112,82,111, 112,102,56, 112,177,131, 51,164],
    [112,50,149, 112,103,78, 112,191,166, 10,216],
    [112,52,136, 112,99,60, 112,180,154, 9,185],
    [112,83,111, 112,109,74, 112,187,119, 53,162],
    [112,117,90, 112,141,54, 112,198,105, 91,146],
    [112,51,150, 112,83,79, 112,185,169, 6,226],
    [112,72,130, 112,121,60, 112,192,166, 8,205],
    [112,61,143, 112,109,73, 112,193,163, 17,223],
    [113,73,109, 127,118,56, 127,194,128, 36,166], // unicorn
    [112,66,138, 112,91,82, 112,177,166, 31,220],
    [112,108,105, 112,139,60, 112,204,124, 84,162],
    [112,51,147, 112,103,78, 112,190,158, 13,224],
    [112,62,141, 112,109,77, 112,187,162, 12,183],
    [119,45,155, 122,84,76, 119,174,162, 5,208],
    [112,48,154, 112,85,73, 112,174,166, 6,208],
    [112,57,149, 112,103,81, 112,191,153, 11,221],
    [112,86,124, 112,126,66, 112,191,153, 54,183],
    [112,62,99, 112,83,58, 112,165,152, 24,161],
    [112,67,140, 112,110,66, 112,189,160, 24,194], // wolf
    [112,62,125, 112,98,67, 112,193,151, 15,187],
    [112,41,121, 112,82,54, 112,191,105, 6,176],
    [112,51,150, 112,103,80, 112,190,163, 14,224],
    [111,43,114, 111,77,59, 105,186,103, 6,172]
  ];
  for(const [hx,hy,w,bx,by,d,nx,ny,nw] of starFit)fit.push([hx,hy,w,0,bx,by,d,0,nx,ny,nw,0]);

  // Contact point on each brim and width relative to this animal's temples.
  const brim=[null,[50,82,1.05],[54,85,1.15],[50,90,1.07],[50,81,1.16],[50,53,1.12],
    [50,90,.91],[50,73,1.04],[50,63,1.16],[50,76,1.06],[50,90,.86],[50,87,1.07],
    [50,89,1.18],[50,90,.99],[49,90,1.11],[50,90,1.08],[39,72,1.36],[50,87,1.07],
    [50,85,1.13],[50,90,1.09],[49,22,1.34],[50,87,1.13],[50,87,1.1],[50,56,1.19],[50,82,.95],
    [41,80,1.25],[54,82,1.12],[50,73,1.23],[50,78,1.03]];
  // Lens centres and lens height above the bridge, as fractions of the artwork.
  const frames=[null,[.47,49],[.54,50],[.51,51],[.52,47],[.49,51],[.52,36],[.72,50],
    [.46,52],[.76,50],[.50,54],[.52,52],[.43,58],[.54,52],[.50,50],[.51,50],[.47,50],
    [.54,53],[.43,60],[.48,50],[.40,61],[.43,64]];
  // Width and seam height for each neck piece.
  const collar=[null,[1.05,27],[.88,19],[.67,25],[.85,22],[.84,24],[1.04,20],[.75,21],
    [.73,23],[.69,18],[.75,28],[.82,19],[.89,23],[.92,24],[.85,22],[1.05,30],[.81,24],
    [.81,21],[1.08,21],[1.06,26],[.74,22],[1.06,22]];
  const ratio={"hat":[0,0.8217,0.6472,0.7685,0.6411,0.8721,0.7182,0.4572,0.8515,0.6779,0.6439,0.7333,0.626,0.6749,0.7408,0.7017,0.6733,0.6175,0.657,0.6772,0.82,0.6767,0.6701,1.0643,0.595,0.6101,0.6154,0.6294,0.6119],"specs":[0,0.3937,0.5122,0.5346,0.5149,0.5321,1.2357,0.1008,0.4504,0.1129,0.5018,0.4956,0.4939,0.4519,0.4903,0.4107,0.3969,0.3644,0.4681,0.4429,0.4088,0.5888],"neck":[0,0.4844,0.625,0.563,0.7143,0.3307,0.498,0.7585,0.8458,0.8017,0.5751,0.6208,0.6261,0.5205,0.6447,0.5551,0.5061,0.5738,0.506,0.5697,0.6885,0.4731]};
  // These outlines expose the *original drawing* in front of the equipment.
  // The edge follows the ink contour so an arm can tuck behind an ear, and a
  // nose can sit in front of a frame without a separate skin for each outfit.
  const ears={
    0:['0,0 61,0 84,37 75,51 69,73 65,97 60,119 48,127 0,113'],
    1:['0,0 33,18 51,31 61,42 69,56 54,66 34,90 20,111 0,113','224,0 197,18 183,28 166,48 174,63 194,88 208,114 224,113'],
    2:['0,0 35,8 54,20 70,43 80,63 82,76 63,65 68,79 51,69 61,88 42,83 51,98 35,119 0,101','224,0 199,7 183,17 161,48 175,48 153,62 174,65 184,87 192,106 224,110'],
    8:['0,0 37,22 62,29 79,42 87,68 72,77 65,85 60,86 54,97 57,95 47,114 51,111 38,143 0,132','224,0 178,23 155,34 144,48 139,63 152,70 159,78 166,85 172,96 170,94 184,124 224,134'],
    9:['0,0 65,22 76,27 88,42 82,44 78,61 72,74 64,83 52,93 29,105 0,122'],
    11:['0,0 48,14 63,27 71,43 73,59 68,72 60,84 41,72 28,45','91,47 100,29 116,4 122,3 126,9 120,47 117,65 113,74 105,77 95,73 91,67'],
    14:['25,5 67,5 84,23 96,44 100,69 96,69 90,47 79,29 61,26 53,41 25,42','199,5 157,5 138,23 128,44 124,69 128,69 135,47 146,29 163,26 171,41 199,42'],
    15:['0,0 58,22 81,46 94,66 101,85 88,75 68,67 51,57 25,53 0,76','224,0 166,22 143,46 130,66 123,85 136,75 156,67 173,57 199,53 224,76']
  };
  const snouts={
    0:'134,111 140,106 150,103 162,101 174,104 180,110 183,121 166,136 147,136 136,126',
    1:'116,128 121,125 128,125 135,128 133,134 126,139 118,135',
    2:'154,154 163,150 178,147 185,151 179,165 159,167',
    3:'109,120 111,115 118,113 125,113 132,118 132,129 120,136 110,128',
    6:'124,101 134,97 148,96 159,100 156,111 140,120 129,111',
    7:'111,100 118,95 134,93 145,96 150,103 145,111 128,118 113,110',
    8:'111,129 113,123 116,116 120,109 124,106 128,105 133,106 138,110 142,116 145,125 147,140 146,151 140,159 128,161 117,158 111,152',
    9:'102,129 107,119 115,109 126,101 139,98 148,100 156,105 163,114 168,127 166,137 159,145 144,147 121,151 109,147 103,141',
    12:'88,145 99,137 110,128 119,118 130,116 142,122 154,137 160,143 154,145 130,138 112,146 97,149',
    15:'93,139 101,131 111,117 118,114 125,117 138,139 125,154 112,155'
  };
  function layout([i,h,f,n]){
    const [hx,hy,span,turn,bx,by,gap,angle,nx,ny,nw,tilt]=fit[i];
    const layers=[];
    const art=clip=>layers.push({clip});
    function piece(k,j,width,x,y,ax,ay,a,depth){
      const compression=k==='hat' && j===20 ? .85 : 1;
      const height=width*ratio[k][j]*compression;
      layers.push({k,j,width,height,x,y,ax,ay,a,depth,compression});
    }
    art(null);
    const helmet=[5,8,20,23].includes(h);
    const painted=f===7||f===9;
    const ornate=[12,18,20,21].includes(f);
    // Paint belongs directly on the cheeks, behind ear cups and helmets.
    if(painted){
      const [sx,sy,sw]=({0:[129,143,111],2:[110,149,104],9:[125,142,155]})[i]||[bx,by+(i===13?22:29),gap*1.83];
      piece('specs',f,sw*(helmet ? .87:1),sx,sy+(helmet&&i===9?7:0),50,50,angle,0);
    }
    if(h){
      const [ax,ay,m]=brim[h],full=helmet;
      // Reserve space for high rims and mask crests without lifting a
      // short brim clear of the animal's head.
      const clearance=f===21 ? 13 : ornate ? 7 : f&&[3,5,8,10,11,14,19].includes(f) ? 4 : 0;
      const tight=[4,6,7,8,10,13,14].includes(i);
      const lift=tight?clearance:Math.round(clearance*.68);
      // A frog’s eyes are also its crown. Keep a brim in contact even
      // when the tall frost mask would normally push it upward.
      const y=hy+(h===7?4:0)+(full?3:0)-(i===4?Math.min(2,lift):lift);
      if(h===20){
        // Headphones wrap the head from ear to ear rather than sitting on a brim.
        const [cx,cy,w,a]=i>=16?[hx,starFit[i-16][9],starFit[i-16][10],0]:[[127,10,210,-5],[113,28,200,1],[126,24,211,-3],[112,23,222,1],
          [112,12,238,0],[111,15,196,3],[123,15,193,2],[115,15,209,-3],
          [120,19,225,-3],[114,26,213,-6],[110,9,188,-5],[116,11,213,6],
          [118,16,235,-1],[85,5,156,11],[112,41,181,0],[112,17,230,0]][i];
        piece('hat',h,w*(f?1.055:1),cx+(f?3:0),cy-(f?3:0),50,0,a,2);
      }else if(full){
        const width=span*m*([5,9,11].includes(i)?1:1.08);
        const x=hx+([0,2,6,7,10,12,13,14,15].includes(i)?7:0);
        piece('hat',h,width,x,y-(h===5?13:6),ax,ay,turn,2);
      }else if(i===11&&[1,4,6,7,9,13,14,15,18,19,21,22,24,28].includes(h)){
        piece('hat',h,span*m*.84,hx+28,y-2,ax,ay,turn+6,2);
      }else piece('hat',h,span*m,hx,y,ax,ay,turn,2);
      if(full&&i===11)art(ears[i][1]);
      if(full&&i===14)for(const clip of ears[i])art(clip);
      // Rigid helmets cover the ears. Soft brims tuck behind them.
      const inFront=[4,9,14,16,18,21,22,24,27,28].includes(h);
      if(!full&&ears[i]&&(!inFront||[11,14].includes(i))){
        for(const [side,clip] of ears[i].entries()){
          if(h===25 && (side===1 && i!==11 || i===8))continue;
          if(h===26 && side===0 && [0,1,2,8,9].includes(i))continue;
          art(clip);
        }
      }
    }
    if(f&&!painted){
      const [fraction,ay]=frames[f];
      const snug=helmet||[4,7,13].includes(i);
      const cap=ornate ? (snug?1.015:1.16) : (helmet ? .96:1.06);
      const z=Math.min(span*cap,Math.max(gap/fraction,span*.76));
      const xx=bx+(i===0?1:i===2?3:0)-(helmet&&[0,2,6,7,9,10,12,13].includes(i)?4:0);
      if(f===4||f===6){
        const side=([0,1,2,9,13].includes(i)||(helmet&&f===6&&i!==5))?-1:1;
        const w=span*(f===4?(helmet ? .65:.76):(helmet ? .37:.43));
        piece('specs',f,w,xx+side*gap*(helmet ? .46:.50),by,f===4?50:44,ay,angle,1);
      }else{
        const low=ornate&&snug?3:0;
        piece('specs',f,z,xx,by+low,50,ay,angle,1);
      }
      if(snouts[i]&&!(i===8&&[1,3,5,8,14].includes(f))&&![4,6,7,9,12,16,18,21].includes(f)){
        // Expose the snout below the bridge, keeping each pair connected.
        const seam=by+(f===15?0:3);
        const pts=snouts[i].split(' ').map(t=>t.split(',').map(Number));
        art(pts.map(([x,y])=>[x,Math.max(y,seam+(i===8?Math.pow((x-130)/9,2)*4:0))].join(',')).join(' '));
      }
    }
    if(n){
      const [m,ay]=collar[n];
      const lift=[0,4,3,0,13,4,0,9,10,2,1,6,7,3,13,3,6,4,0,2,1,1][n];
      const bowOnDog=i===0&&[3,5,9,10,11,16,17,20].includes(n);
      const cy=bowOnDog ? 198 : ny-lift+([7,11,13].includes(i)?6:i===2?2:0)+(n===16?6:0)-(i===5&&[4,14].includes(n)?4:0);
      const ax=n===1?43:n===15?56:n===19?46:50;
      // Scale collars to the jersey opening. Keep the number clear even on
      // a short build with a large medal or a double-layer scarf.
      const wearY=Math.min(196,cy), drop=ratio.neck[n]*(1-ay/100);
      piece('neck',n,Math.min(nw*m*.85,(241-wearY)/drop),112+(nx-112)*.72,wearY,ax,ay,tilt,1);
      if([1,2,6,13,15,18,19,21].includes(n)||i===0&&!bowOnDog){
        // Curve the near edge around the jaw. Keep the dog's tongue in front.
        const r=nw*(i===0 ? .213 : .37),low=cy+(i===0 ? 33 : 8);
        const path=[];
        for(let j=-12;j<=12;j++){
          const t=j/12;
          path.push((nx+t*r).toFixed(1)+','+(low-(low-cy+36)*t*t+tilt*t*.8).toFixed(1));
        }
        art(path.join(' '));
      }
    }
    if(n&&muzzleOverCollar[i])art(muzzleOverCollar[i]);
    return layers;
  }
  // Diagonal hinge lines along the ear base. The ear and skull are two
  // pieces with shared fur under the seam. Never move antlers or headgear.
  // Each line ends at the pet's temple. Coordinates face camera-left.
  const earJoints={
    16:[8,90,70,25],17:[13,102,90,55],19:[8,82,70,24],23:[16,75,64,29],
    25:[12,85,82,25],28:[40,114,103,86],29:[8,82,71,24],33:[12,86,72,25],
    34:[30,100,85,62],36:[21,88,81,38],37:[12,91,83,48],39:[8,84,70,24]
  };
  const muzzleOverCollar={
    18:'92,167 98,163 126,165 137,157 133,188 124,204 117,217 119,224 91,224 90,193',
    21:'81,147 148,147 143,174 132,196 111,205 88,196 82,183',
    35:'36,184 65,135 70,122 80,121 88,112 134,114 144,127 157,121 183,175 196,186 156,184 151,166 146,134 139,135 132,174 164,177 156,213 86,211 72,148 58,186',
    38:'86,118 93,98 134,98 135,116 125,162 116,224 107,224 96,164',
    40:'94,98 145,78 156,133 155,204 120,224 112,224 113,189 112,154'
  };
  function hingedEars(g,source,frame,i,motion){
    const [x,y,u,v]=earJoints[i],near=frame===1;
    const ear=(sign,pad)=>{
      const shift=near?sign>0?7:18:0;
      const edge=sign>0?224:0,tip=edge+shift-sign*(u+pad),slope=edge+shift-sign*(x+pad);
      g.moveTo(edge,0);g.lineTo(tip,0);g.lineTo(tip,v+pad);
      g.lineTo(slope,y+pad);g.lineTo(edge,y+pad);g.closePath();

    };
    g.save();g.beginPath();g.moveTo(0,0);g.lineTo(224,0);g.lineTo(224,224);g.lineTo(0,224);g.closePath();
    ear(-1,0);ear(1,0);g.clip('evenodd');source();g.restore();
    const t=motion.time||0,lift=motion.lift||0,run=motion.move||0;
    for(const sign of [-1,1]){
      const cycle=t*(2.7+(i%4)*.4)+i*.43+sign*.52;
      const twitch=Math.pow(Math.max(0,Math.cos(cycle*.41)),9)*Math.sin(cycle*3.1);
      const angle=sign*(i===28?.148:.096)*Math.max(-1,Math.min(1,
        (lift-.32)*1.4+.23*run*Math.sin(cycle*2.65)+.69*twitch));
      g.save();
      const [cx,cy]=[(sign>0?224:0)+(near?sign>0?7:18:0)-sign*(x+u)*.5,(y+v)*.5];
      g.translate(cx,cy);g.rotate(angle);g.translate(-cx,-cy);
      g.beginPath();ear(sign,6);g.clip();source();g.restore();
    }
  }

  const deg=Math.PI/180;
  const headOn=[
    [125,103,165,95],[113,112,176,106],[112,130,169,121],[116,111,166,101],
    [92,63,167,59],[121,117,170,115],[119,89,169,86],[109,88,169,80],
    [116,117,166,108],[116,101,176,93],[105,94,158,90],[102,123,156,117],
    [107,110,171,107],[89,58,153,55],[104,105,164,99],[100,103,163,103]
  ];
  const edgeEyes=[
    [158,100],[171,112],[167,128],[170,99],[132,64],[171,117],[168,81],[162,87],
    [167,110],[156,100],[153,90],[157,113],[157,114],[114,59],[167,108],[160,117]
  ];
  const awayEyes=[
    [176,102],[182,108],[177,126],[184,106],[163,63],[184,114],[182,86],[182,92],
    [182,112],[174,101],[175,87],[169,116],[176,108],[142,63],[179,103],[182,115]
  ];
  // Right profile: centre of cap, temple line, width, eye centre, throat.
  const side=[
    [109,53,137,154,93,113],[105,73,156,162,110,112],
    [110,77,141,157,127,108],[102,58,151,160,99,109],
    [100,31,131,130,62,111],[107,61,142,166,107,103],
    [116,52,141,161,82,118],[105,48,155,152,83,110],
    [107,76,142,156,112,112],[103,64,142,145,103,110],
    [101,51,143,147,85,105],[113,69,137,139,115,111],
    [106,66,161,144,119,107],[78,31,127,109,62,92],
    [120,65,124,156,104,131],[108,63,146,152,108,113]
  ];
  const rearLine=[60,69,72,67,49,58,50,56,77,64,62,71,65,48,78,72];
  // Left and right iris positions in each three-quarter drawing. Some
  // animals wink or tilt their head, unlike the corresponding profile pose.
  const nearEyes=[
    [143,106,175,91],[143,111,185,107],[142,133,173,121],[135,112,181,104],
    [109,66,168,65],[141,119,180,107],[146,87,184,86],[131,89,184,85],
    [146,115,181,99],[136,103,180,91],[130,94,169,87],[128,120,167,109],
    [134,116,183,103],[104,63,158,58],[138,106,184,97],[125,109,181,106]
  ];
  // Measured eye landmarks on each turn. In each row the first two
  // paintings show both eyes. The last three turn the far eye away.
  // 22.5° L/R/Y    45° L/R/Y      67.5° eye    profile       112.5°
  const eyes=[
    [55,92,55,    65,97,54,     66,55,    76,54,    96,56],
    [57,86,65,    64,92,65,     68,68,    76,67,    90,63],
    [55,82,56,    66,87,55,     73,56,    75,56,    90,57],
    [56,93,52,    70,96,54,     71,55,    77,52,    96,54],
    [62,85,52,    66,88,51,     75,51,    78,47,    95,50],
    [52,82,55,    57,85,55,     64,55,    63,59,    83,57],
    [55,77,69,    61,82,69,     70,70,    75,71,    83,67],
    [57,92,44,    65,95,44,     74,44,    77,47,    95,47],
    [56,83,61,    65,94,60,     72,61,    81,57,    91,58],
    [60,89,55,    68,94,56,     75,57,    83,57,    94,56],
    [61,87,59,    68,92,57,     71,58,    77,55,    92,57],
    [46,95,46,    57,91,47,     65,48,    70,47,    94,54],
    [49,78,69,    58,83,68,     63,69,    70,70,    82,65],
    [56,93,54,    66,97,53,     71,52,    77,53,    96,54],
    [57,92,56,    64,94,56,     67,54,    77,52,    97,53],
    [61,97,42,    66,97,42,     70,44,    75,44,    96,44],
    [61,94,43,    66,97,42,     71,45,    75,44,    96,45],
    [53,91,54,    67,99,53,     67,53,    79,52,    96,51],
    [56,86,64,    66,92,65,     68,62,    76,60,    89,62],
    [55,85,40,    62,86,41,     59,39,    67,37,    94,42],
    [59,88,56,    65,93,56,     72,57,    73,56,    89,52],
    [55,88,47,    58,90,47,     65,49,    76,52,    89,51],
    [57,85,44,    58,84,42,     57,40,    56,41,    80,42],
    [56,94,54,    66,98,54,     69,54,    78,54,    96,53],
    [56,86,41,    57,86,40,     63,43,    68,37,    82,41]
  ];
  starFit.forEach(([hx,hy,w],k)=>{
    const [l,r,y,u,v,b,x,z,ex,ey,m,q]=eyes[k].map(value=>value*2);
    const long=k===22||k===24;
    side.push([long?80:98,hy,w,x,z,long?86:k===5?80:k===2?121:106]);
    rearLine.push(hy);
    headOn.push([l,y,r,y]);nearEyes.push([u,b,v,b]);
    edgeEyes.push([ex,ey]);awayEyes.push([m,q]);
  });

  // Height relative to the width of each scarf, necklace or band viewed
  // from the back. A pin or brooch on the front has no visible rear side.
  const backDrop=[0,.45,.51,.28,.32,0,.5,.32,.32,.34,0,.47,.37,.49,.32,.48,0,.42,.51,.57,.49,.38];
  const bands=[1,2,6,13,15,18,19,21];
  const layerCache=new Map();
  function outfit(s){

    const key=valid(s)?s:'sa'+species(s).toString(36)+'000';
    if(layerCache.has(key))return layerCache.get(key);
    const ids=read(key),layers=layout(ids);
    for(const layer of layers)if(layer.clip)layer.pts=layer.clip.split(' ').map(pt=>pt.split(',').map(Number));
    const info={ids,layers};
    if(layerCache.size>=96)layerCache.delete(layerCache.keys().next().value);
    layerCache.set(key,info);return info;
  }
  function images(){
    const C=root.Cabinet;
    if(!C||!C.image)return {};
    return {stars:[C.image('run-allstars'),C.image('run-allstars2')],angles:[C.image('run-allstars-turn'),C.image('run-allstars-turn2')],faces:C.image('run-look-faces'),gear:C.image('run-look-gear'),hats:C.image('run-look-hats')};
  }
  // Cabinet.image intentionally withholds an image until it is decoded.
  // A static lobby portrait needs a redraw even when it finishes after the
  // enter animation or comes in over a slow network. Share the cabinet cache.
  function preload(onReady){
    const first=images();
    if(typeof onReady!=='function')return first;
    const ready=set=>set.faces&&set.gear&&set.hats&&set.stars.every(Boolean)&&set.angles.every(Boolean);
    if(ready(first))onReady();
    else if(root.Cabinet?.image&&root.setTimeout){
      let delay=80;
      const deadline=Date.now()+120000;
      const poll=()=>{
        const assets=images();
        if(ready(assets)||Date.now()>deadline)onReady();
        else root.setTimeout(poll,delay=Math.min(800,Math.ceil(delay*1.4)));
      };
      root.setTimeout(poll,delay);
    }
    return first;
  }

  // The head leads a turn, then settles once the shoulders have arrived.
  // Keep that world-space motion independent from the discrete illustrated
  // angles, avoiding left/right flicker at the edge of a stance. A cut,
  // seek, character change or new canvas always starts a fresh track.
  const sightLines=new WeakMap(),angleStep=Math.PI/8;
  function gaze(g,motion,animal,yaw,roll){
    if(!Number.isFinite(motion?.time)||!Number.isInteger(motion.seat))
      return {yaw,roll,index:Math.round(yaw/angleStep)};
    let seats=sightLines.get(g);
    if(!seats){seats=new Map();sightLines.set(g,seats)}
    const h=seats.get(motion.seat),dt=motion.time-(h?.time||0);
    if(!h||motion.cut||animal!==h.animal||dt<0||dt>.135){
      const head={animal,time:motion.time,yaw,roll,index:Math.round(yaw/angleStep),rate:0};
      seats.set(motion.seat,head);return head;
    }
    if(dt<.00001)return h;
    const delta=Math.atan2(Math.sin(yaw-h.yaw),Math.cos(yaw-h.yaw));
    // A short critically damped response filters single-packet direction
    // noise while retaining the peak speed of a spin or reverse finish.
    const omega=62+23*Math.min(1,Math.abs(delta)*2),decay=Math.exp(-omega*dt);
    const rem=(-delta+(h.rate-omega*delta)*dt)*decay;
    h.rate=Math.max(-26,Math.min(26,(h.rate-(h.rate-omega*delta)*dt*omega)*decay));
    h.yaw+=delta+Math.max(-.36,Math.min(.36,rem));
    h.roll+=(roll-h.roll)*(1-Math.exp(-dt*56));
    h.time=motion.time;
    const card=h.yaw/angleStep;
    // The overlap band shrinks while moving quickly. Tiny opposing shoulder
    // motions should not cause a back-and-forth swap of the head artwork.
    const overlap=.125/(1+.18*Math.abs(h.rate));
    if(Math.abs(card-h.index)>.5+overlap)h.index=Math.round(card);
    return h;
  }

  function draw(c,s,x,y,width,yaw=0,roll=0,motion=null){
    if(!(width>0)||!Number.isFinite(x+y+width+yaw+roll))return;
    const look=outfit(s),{ids:[i,h,f,n],layers}=look,{faces,gear,hats,stars,angles}=images();
    const rosterHead=i>=16,sheet=i>=26?1:0,index=i-(sheet?26:16),star=stars?.[sheet],turn=angles?.[sheet];
    const sight=gaze(c,motion,i,yaw,roll);
    const phase=Math.atan2(Math.sin(sight.yaw),Math.cos(sight.yaw)),a=Math.abs(phase)/deg,flip=phase<0;
    roll=sight.roll;
    c.save();c.translate(x,y);c.rotate(roll);
    // Keep the small on-court poses and the larger locker preview legible.
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality=width>56?'high':'medium';c.scale(width/212,width/212);
    if(rosterHead?!star&&!turn:!faces){
      c.beginPath();c.ellipse(0,0,99,92,0,0,2*Math.PI);c.fillStyle=fur[i].mid;c.fill();
      c.lineWidth=8;c.strokeStyle='#221930';c.stroke();c.restore();return;
    }
    // Each cell contains a separate painted angle. Mirroring is restricted to
    // profile poses so the face cannot flip when the camera crosses its axis.
    const cell=(frame,clip)=>{
      const tile=168,sx=(i%4+frame%3*4)*tile,
            sy=((i>>2)+Math.floor(frame/3)*4)*tile;
      if(clip){
        c.save();c.beginPath();for(const pt of clip)c.lineTo(pt[0],pt[1]);c.closePath();c.clip();
      }
      if(!rosterHead)c.drawImage(faces,sx,sy,tile,tile,0,0,224,224);
      else{
        const source=()=>{
          if((frame===0||!turn)&&star)c.drawImage(star,index%5*448,Math.floor(index/5)*448,448,448,0,0,224,224);
          else c.drawImage(turn,index*176,Math.max(1,frame)*176,176,176,0,0,224,224);
        };
        if(frame<=1&&motion&&earJoints[i]&&!clip&&width>35&&![5,8,20,23].includes(h))hingedEars(c,source,frame,i,motion);
        else source();
      }
      if(clip)c.restore();
    };
    function art(image,j,x,y,w,height,ax,ay,angle=0,start=0,fraction=1){
      if(!image)return;
      c.save();c.translate(x,y);c.rotate(angle*deg);
      c.drawImage(image,j%7*192+4+184*start,Math.floor(j/7)*144+4,184*fraction,136,-ax*w/100,-ay*height/100,w,height);c.restore();
    }
    function front(z){
      if(!z.k)return cell(0,z.pts);
      const j=(z.k==='hat'?0:z.k==='specs'?28:49)+z.j-1;
      art(gear,j,z.x,z.y,z.width,z.height,z.ax,z.ay,z.a);
    }
    function obliqueHat(z,frame){
      const near=frame<=2,back=frame>=6;
      if(frame===1){
        art(gear,h-1,z.x+Math.sin(a*deg)*11,z.y,z.width,z.height,z.ax,z.ay,z.a*.8);
        return;
      }
      let [x,sy,span]=side[i];
      const [ax,ay,factor]=brim[h],turn=Math.sin(a*deg);
      if(back)x=112+(x-112)*turn;
      else if(near)x=(112+x)*.5+7;
      const line=back?rearLine[i]:near?(fit[i][1]+sy)/2:sy;
      let w=(fit[i][2]+(span-fit[i][2])*turn)*factor;
      if(!back&&[1,8,19].includes(h)){w*=1.13;x+=12}
      let H=w*ratio.hat[h],Y=line+(f&&!back?-5:0),anchor=ay;
      if(h===20){
        w=210-54*turn;H=158;Y=7;anchor=0;
      }else if(h===5||h===8||h===23){
        w*=1.045;H=w*ratio.hat[h];anchor=h===5?50:h===8?74:55;
      }else if(h===16)x-=10;
      if(!hats)return front(z);
      const anchorX=back&&[16,25,26].includes(h)?100-ax:ax;
      art(hats,(back?28:0)+h-1,x,Y,w,H,anchorX,anchor,turn*5);
    }
    function eyewear(z,frame){
      if(frame>=6)return;
      let [, , ,ex,ey]=side[i];
      const patch=f===4,mono=f===6,paint=f===7||f===9;
      const near=frame<=2;
      if(frame===4)[ex,ey]=edgeEyes[i];
      else if(frame===5)[ex,ey]=awayEyes[i];
      const [X,Y,R,B]=frame===1?headOn[i]:nearEyes[i], slant=Math.atan2(B-Y,R-X)/deg;
      if(near){ex=X;ey=Y}
      const facing=frame===1?.96:.88;
      if(paint&&near){
        art(gear,28+f-1,(X+R)/2-6,(Y+B)/2+29,z.width*facing,z.height,50,50,slant*.75);return;
      }
      if(paint){
        art(gear,28+f-1,ex-5,ey+31,64,13,50,50,2,0,.47);return;
      }
      if(near&&!patch&&!mono){
        const w=Math.min(174,Math.max(z.width*(facing-.12),Math.min(z.width*(rosterHead?1.08:facing),(R-X)/frames[f][0])));
        art(gear,28+f-1,(X+R)/2,(Y+B)/2,w,z.height*.93,50,z.ay,slant*.78);return;
      }
      const w=(mono?45:patch?89:Math.min(62,Math.max(49,z.width*.395)))*(frame===5?.54:frame===4?.82:1);
      if(!mono){
        c.beginPath();c.moveTo(ex-w*.24,ey-1);c.quadraticCurveTo(ex-w*.85,ey-9,ex-w*1.12,ey+1);
        c.lineCap='round';c.strokeStyle='#181839';c.lineWidth=patch?10:8;c.stroke();
        if(!patch){c.strokeStyle=[2,5,12,13,14,15,17,18].includes(f)?'#ffbd44':'#494670';c.lineWidth=3;c.stroke()}
      }
      art(gear,28+f-1,ex+1,ey,w,mono?65:patch?52:Math.max(43,Math.min(78,z.height*.95)),50,z.ay,0,0,mono||patch?1:.49);
    }
    function collarView(z,frame){
      const behind=frame>=5,piped=bands.includes(n);
      const rear=frame===8,front=frame<=2;
      const w=z.width*(front?.98:behind?.96:piped?.91:.8);
      const aX=rear?112:behind?116:front?z.x+frame*4:side[i][5]+10;
      if(behind){
        if(backDrop[n])art(gear,70+n-1,aX,(i===0&&n===4?188:193),w,w*backDrop[n]*.8,50,25,rear?0:4);
      }else{
        const fitLift=i<16?0:i===18?23:i===21?18:i===29||i===39?11:i===35?18:5;
        const Y=(piped?190:i===0&&n===9?193:198)-fitLift,H=Math.min(z.height*.95,(242-Y)/(1-z.ay/100));
        art(gear,49+n-1,aX,Y,w,H,z.ax,z.ay,front?z.a:5);
      }
    }
    function paint(frame){
      c.save();
      if(flip&&frame!==0&&frame!==8)c.scale(-1,1);
      c.translate(-112,-112);
      if(frame===0){for(const z of layers)front(z)}
      else{
        if(frame>=5)for(const z of layers)if(z.k==='neck')collarView(z,frame);
        cell(frame);
        for(const z of layers){
          if(z.k==='specs')eyewear(z,frame);
          else if(z.k==='hat')obliqueHat(z,frame);
          else if(z.k==='neck'&&frame<5)collarView(z,frame);
        }
      }
      c.restore();
    }

    const edgeIndex=((sight.index%16)+16)%16,frame=Math.min(edgeIndex,16-edgeIndex);
    const shift=motion?Math.sin(phase)-Math.sin(edgeIndex*angleStep):0;
    c.translate(Math.sin(phase)*(motion?8:4)+shift*14,Math.cos(phase)*1.2);
    paint(frame);
    c.restore();
  }
  // Back anatomy. Anchor points use the same normalized height units as
  // RunPlayers. The original painted parts occupy two rows below the hats.
  // Width, height, seam X/Y (fractions), natural pitch, beat, reach, drop.
  const appendages=[
    [23,15,.07,.73,.49,6.8,4,1],   // retriever brush
    [21,13,.06,.80,.43,2.5,6,2],   // tabby
    [29,18,.07,.76,.42,2.7,5,3],   // fox
    [12,11,.39,.48,0,3.8,0,1],     // panda
    null,                           // frog markings live on the thighs
    [22,17,.07,.83,.48,3.1,4,0],   // monkey curl
    [10,8,.07,.74,.46,2.9,16,6],   // lion tuft
    [23,14,.06,.80,.41,2.4,7,4],   // tiger
    [11,8,.18,.65,.42,3.6,0,1],     // koala rump
    [15,12,.07,.83,.49,4.7,2,1],   // pig corkscrew
    [18,12,.08,.76,.45,3.8,3,5],   // octopus
    [27,18,.06,.75,.41,2.1,3,3],   // unicorn
    [12,7,.08,.79,.4,2.8,2,4],     // penguin
    [27,16,.07,.79,.36,2.3,3,5],   // dinosaur
    [21,12,.05,.84,.42,15,0,0],    // bee
    [17,11,.06,.74,.36,2.75,2,4],  // owl
    // All-star strips. Matching hand-inked tufts, brushes and flight feathers
    // occupy the spare top row of the turn sheets, in roster order.
    [24,18,.06,.91,.53,3.8,6,5],   // cheetah
    [26,18,.07,.90,.58,3.1,4,2],   // fox
    [11,10,.08,.88,.34,6.1,2,.7],   // goat
    [23,17,.07,.89,.54,2.8,7,4],   // tiger
    [12,10,.07,.90,.66,2.9,15,8],  // lion
    [11,12,.09,.90,1.1,3.0,12,10], // giraffe
    [12,9,.08,.90,.66,4.5,2,2],    // stag
    [9,8,.18,.76,.38,2.8,0,1],     // polar bear
    null,                           // gorilla
    [11,10,.47,.46,.18,3.5,0,1],   // panda
    [25,19,.09,.89,.77,2.55,5,5],  // unicorn
    [12,10,.12,.84,.44,6.4,2,1],   // bulldog
    [9,10,.32,.73,.31,5.5,0,.5],   // rabbit
    [23,19,.06,.88,.64,3.3,6,4],   // jaguar
    [10,12,.11,.91,.99,2.31,11,9], // bison
    [14,11,.05,.92,.51,3.3,2,3],   // hawk
    [16,11,.05,.92,.51,2.85,2,3],  // eagle
    [23,17,.06,.92,.48,3.1,6,3],   // panther
    [13,9,.11,.87,.47,5.2,2,1],    // lynx
    [18,17,.06,.91,1.13,2.4,4,6],  // elephant
    [25,17,.11,.90,.74,3.6,4,4],   // wolf
    [13,12,.09,.91,.53,4.6,3,3],   // boar
    [18,12,.06,.92,.61,3.15,3,4],  // crane
    [22,19,.06,.92,.66,3.4,6,4],   // leopard
    [13,10,.06,.91,.71,3.65,2,3]   // flamingo
  ];
  function tail(g,avatar,x,y,scale,yaw,t,movement=0,roll=0,gesture=0){
    const i=species(avatar),part=appendages[i];
    if(!part||!(scale>0)||!Number.isFinite(x+y+scale+yaw+t))return false;
    const star=i>=16,img=root.Cabinet?.image?.(star?(i>=26?'run-allstars-turn2':'run-allstars-turn'):'run-look-hats');
    if(!img||img.height<1488)return false;
    const [w,h,ax,ay,pitch,hz,reach,drop]=part,
      speed=Math.min(1,Math.max(0,movement||0)),flair=Math.min(1,Math.max(0,gesture||0)),
      sin=Math.sin,cos=Math.cos,S=sin(yaw),C=cos(yaw),T=t*hz+i*.91,
      step=sin(9.2*t-.47),bob=sin(T-.61),swing=sin(T),
      // Project a lateral sweep and its depth along the player's back.
      lateral=(i===0?.67+.32*sin(T):.71+.19*swing)+.12*speed*step,
      dx=lateral*C-S,dz=lateral*S+C,
      slope=drop-1.7*speed+2*speed*step-2*flair,
      baseX=reach*dx,baseY=slope-reach*.18*dz,
      sx=star?(i-(i>=26?26:16))*176:i%8*168+4,sy=star?0:1156+(i>>3)*168,dim=star?176:160;
    g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(roll||0);
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
    function piece(x,y,angle,side,width=w,height=h){
      g.save();g.translate(x,y);g.scale(side,1);g.rotate(angle);
      g.drawImage(img,sx,sy,dim,dim,-ax*width,-ay*height,width,height);
      g.restore();
    }
    function tendon(px,py,mx,my,r){
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(mx,my,px,py);
      g.lineCap='round';
      for(const [col,size] of [['#211530',r+1.7],[fur[i].mid,r],[fur[i].light,r*.31]]){
        g.lineWidth=size;g.strokeStyle=col;g.stroke();
      }
    }
    if(i===14){
      // Each translucent wing is hinged at the shoulder blade. The hind
      // wing trails the leading edge by a little under a quarter cycle.
      for(const j of (S<0?[1,-1]:[-1,1])){
        for(let n=1;n>=0;n--){
          const pulse=sin(T-n*.83)+.23*sin(T*2-.52),span=n?.66:1,
            beat=.16+speed*.14+flair*.24,
            outward=j*C-S*.87,edge=Math.abs(outward),
            size=span*(.52+.48*Math.min(1,edge))*(1-.08*pulse);
          g.globalAlpha=n?.87:.94;
          piece(j*C*6-S*2,n?2:0,(n?.74:.08)-beat*pulse-.14*flair,
            outward<0?-1:1,w*size,h*span*(.84+.16*edge));
        }
      }
    }else if(i===3||i===8||i===23||i===25||i===28){
      piece(-S*1.2,1+.66*bob-speed*step,roll*.25+.14*swing,S>0?-1:1);
    }else if(i===10){
      for(const j of [-1,0,1]){
        const wave=sin(T-j*1.28),span=.74+j*.07+.2*(j===0),
          outward=j*C-S*.89+.26*wave;
        piece(j*C*4-S,2+j+1.6*wave,.89+.36*sin(T-.82-j)-speed*.4-flair*.28,
          outward<0?-1:1,w*span*(.52+.48*Math.min(1,Math.abs(outward))),h*span);
      }
    }else if(i===12||i===15||i===31||i===32||i===38||i===40){
      const fan=(star?.26:i===15?.33:.17)+flair*.25+.07*bob;
      for(let j=-1;j<=1;j++){
        const axis=-S+.48*j*C,mag=Math.min(1,Math.abs(axis));
        const angle=(star?2.10:1.75)-1.04*mag+fan*j*S+.11*sin(T-.55*j);
        piece(j*C*2.6,1-.5*j,angle,axis<0?-1:1,w*(1-.15*Math.abs(j)),h*(.66+.24*mag));
      }
    }else{
      // The flexible root and the painted outer part have different phases.
      // Cat and monkey lift their tips, a dinosaur counters the hips.
      const lion=i===6||i===20||i===21||i===30,dog=i===0||i===27||i===36,tiger=i===7||i===16||i===19||i===29||i===33||i===39,monkey=i===5,
        tilt=dog?-.18:i===1?-.32:monkey?-.1:i===11?.37:i===13?.05:.04,
        wag=dog?.36:i===9?.35:monkey?.29:i===13?.13:.22,
        angle=pitch+tilt+wag*sin(T-1.1)+.12*speed*step-.13*speed-.3*flair
          +.17*dz+(lion||tiger?.19*bob:0),
        lift=baseY+(lion?4:1.2)*bob,side=dx<0?-1:1,
        length=.24+.76*Math.min(1,Math.abs(dx)+.1);
      tendon(baseX,lift,baseX*.43,baseY+2.5+2*swing,lion?2.6:i===2||i===11||i===13||i===17||i===26||i===36?6:3.6);
      piece(baseX,lift,angle,side,w*length,h);
    }
    g.restore();return true;
  }
  root.RunLooks={draw,palette,names,preload,tail,forPlayer,species,roster};
  if(typeof module!=='undefined')module.exports=root.RunLooks;
})(typeof window!=='undefined'?window:globalThis);
