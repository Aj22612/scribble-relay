// Structural details at the two changeovers between orbital installations.
// All anchors reference the lower plate's first scanline.
const {sin,cos,PI,min,max,floor}=Math
const clamp=x=>max(0,min(x,1)),sm=x=>clamp(x)**2*(3-2*clamp(x))
const noise=x=>{let f=sin(931.6*x)*9648.71;return f-floor(f)}
const N='#050419',D='#120d27',P='#2e2043',V='#4c4163',M='#817289',A='#feeac5',Y='#ffc364',H='#ba734b',O='#753f37',B='#271833',C='#75ebfa',J='#cbecff'
const bays=new WeakMap()
function surface(c){
 let panel=bays.get(c)
 if(!panel){
  if(c.canvas.ownerDocument){
   panel=c.canvas.ownerDocument.createElement('canvas');panel.width=1672;panel.height=195
  }else if(typeof OffscreenCanvas!=='undefined')panel=new OffscreenCanvas(1672,195)
  else panel=new c.canvas.constructor(1672,195)
  bays.set(c,panel)
 }
 return panel
}
export function fittings(c,i,k,stationPanel){
 if(i!==4&&i!==5)return
 let f=sm(k/.21)*sm((1-k)/.21)
 if(f===0)return
 // Composite all layers together before fading, so dense nested details
 // don't resolve sooner than their parent silhouette.
 const main=c,layer=stationPanel||surface(main)
 c=layer.getContext('2d')
 c.clearRect(0,0,1672,195)
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const grad=(x,y,X,Y,...v)=>{let g=c.createLinearGradient(x,y,X,Y);v.forEach((q,j)=>g.addColorStop(j/(v.length-1),q));return g}
 function draw(fill,stroke,w,q){
   c.beginPath();c.moveTo(q[0],q[1]);for(let j=2;j<q.length;j+=2)c.lineTo(q[j],q[j+1])
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function p(col,...q){draw(col,null,0,q)}
 function ink(col,...q){draw(col,N,1.85,q)}
 function l(col,w,...q){draw(null,col,w,q)}
 function ell(x,y,rx,ry,col,stroke){c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.34;c.stroke()}}
 function screw(x,y,d=1){
  ell(x,y,1.92*d,1.96*d,N);rect(x-1.1*d,y-1.3*d,1.6*d,1.8*d,H);rect(x-1.2*d,y-1.35*d,1*d,.87*d,A)
 }
 function wire(col,w,x,y,...q){
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(...q)
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function chips(x,y,w,h,n){
   for(let j=0;j<n;j++){
    let a=x+floor(noise(j+x)*w),b=y+floor(noise(j+7.12+y)*h),u=1+floor(noise(j+1)*2.5)
    rect(a,b,u,1.4,j%5?O:D);rect(a,b+1.38,u*.8,.8,j%3?H:Y)
   }
 }
 function lamp(x,y,t){
  let s=.61+.31*cos(2*PI*k*2+t)
  let g=c.createRadialGradient(x,y,0,x,y,10)
  g.addColorStop(0,'#fff29a');g.addColorStop(.25,'#ff8e218b');g.addColorStop(1,'#ee510800')
  c.save();c.globalAlpha*=s;rect(x-10,y-10,20,20,g);ell(x,y,2,1.45,A);c.restore()
 }
 const rail=(x,y,w,h)=>grad(x,y,x+w,y+h,A,Y,H,V,P,D,V)
 const metal=(x,y,w,h)=>grad(x,y,x+w,y+h,D,V,P,M,H,O,P,C)
 c.save()
 c.translate(0,28);c.lineJoin='round';c.lineCap='round'
 if(i===4){
  // Relay Nine. The rear riser's pipe head meets a bellows and stub valve.
  ink(metal(255,0,40,0),256,148,256,110,262,98,289,99,298,108,298,156,284,152)
  l(C,1.45,296,109,297,154);l('#92bfd0',1,292,117,293,141)
  ink(grad(254,101,299,101,P,V,H,Y,H,V,P,V,C),252,109,252,97,259,92,288,93,299,101,299,112,281,109,264,108)
  ink(grad(257,86,292,101,C,V,P,D),255,96,261,88,269,86,283,87,292,91,297,99,277,95)
  l(J,1.4,257,94,262,89,271,87,284,88,291,91,296,98)
  l(N,2,255,103,278,104,298,107)
  for(let j of [258,270,285,295])screw(j,100.1+(j-258)*.112,.86)
  l(D,2.7,261,119,279,120,296,123)
  l(V,1.2,261,121,279,122,295,125)
  l(N,1.8,274,124,274,145);l(H,1.2,276,125,276,141)
  chips(279,126,13,19,12);screw(265,134);screw(290,131,.82)
  // Closely spaced delivery pipes seat in staggered retaining shoes.
  ink(grad(137,114,178,127,V,M,V,P),130,139,135,130,151,120,163,118,176,124,178,148,155,145)
  ink(metal(136,0,42,0),133,135,158,132,177,133,178,148,134,143)
  l(C,1,136,133,154,131,177,132);l(D,1.7,151,132,151,143)
  screw(140,137);screw(165,138);chips(140,125,26,5,9);chips(157,135,15,7,6)
  // Short right-hand cantilever seats the cliff foot on the truss.
  ink(grad(1482,100,1482,126,P,D,N),1446,110,1494,108,1547,110,1556,119,1540,122,1495,120,1449,119)
  p(V,1451,111,1504,112,1511,116,1455,115)
  l(N,2.4,1452,108,1496,89,1513,117)
  ink(grad(1471,91,1481,115,Y,H,P,V),1442,109,1445,99,1499,78,1502,86,1500,95,1452,112,1451,118,1445,116)
  l(A,2,1444,102,1448,99,1497,80)
  l(H,1,1453,110,1497,94)
  chips(1451,98,8,5,4);chips(1474,89,9,6,4);screw(1450,104,.89);screw(1464,100);screw(1489,89)
  ink(grad(1492,82,1512,109,'#705c87',V,'#272651',D),1497,76,1506,61,1517,55,1513,68,1507,88,1519,99,1534,104,1556,92,1554,109,1540,115,1515,109,1501,99)
  p('#896e99',1499,77,1505,66,1513,59,1509,72,1500,85)
  p('#403456',1503,97,1508,82,1519,88,1521,97,1535,82,1540,105,1520,105)
  p('#263156',1538,93,1550,86,1556,73,1555,98,1545,108,1538,105)
  l('#9fd3ec',1.8,1500,74,1504,66,1509,63)
  ink(metal(1483,112,0,9),1487,108,1510,108,1517,112,1556,112,1554,118,1512,120,1489,116)
  l(M,1.25,1490,109,1509,110,1516,113,1554,113)
  screw(1504,113,.85);screw(1537,116,.8)
  ink(grad(1569,91,1575,106,P,V,D),1571,114,1619,90,1629,89,1627,102,1571,125)
  l(H,1,1572,114,1622,91);l(V,1.4,1575,119,1620,99)
  for(let x of [1581,1595,1609])screw(x,116-(x-1581)*.47,.78)
  ink(metal(1554,77,16,0),1556,88,1559,81,1571,80,1574,87,1573,118,1557,123)
  ink(rail(1555,82,19,1),1553,87,1556,80,1571,77,1577,82,1576,88,1556,93)
  ink(metal(1550,0,24,0),1552,109,1576,105,1576,116,1551,122)
  screw(1565,85);screw(1560,115,.79)
  lamp(1449,114,3)
 }else{
  // The Tether. Two cables land in the same weathered splice block.
  ink(rail(174,-1,44,20),174,15,191,-1,213,-16,224,-22,213,10,209,26,187,36,179,28)
  ink(grad(183,15,187,30,M,P,V),181,16,210,2,214,19,204,25,182,31)
  l(Y,1.2,181,16,212,3);l(D,2.2,198,10,199,25)
  for(let j of [189,203]){
   let off=j===189?4:-2
   ink(rail(j,20,11,0),j,20+off,j+11,17+off,j+10,32+off,j+3,34+off,j,32+off)
   screw(j+5,25+off);l(N,1.4,j+2,29+off,j+9,27+off)
  }
  // A shuttle car at the loose end of the cool station's second lift.
  wire(N,3.9,500,81,481,96,499,126,513,96)
  wire(H,1.4,500,81,481,96,499,126,513,96)
  wire(N,3.4,517,81,530,90,520,114,505,103)
  wire(M,1.2,517,81,530,90,520,114,505,103)
  ink(metal(497,0,14,0),498,50,513,50,513,72,498,72)
  ink(rail(494,53,23,1),495,49,516,49,517,54,515,60,495,60,493,57)
  l(A,1,495,50,514,50);screw(499,55,.9);screw(512,55,.9)
  ink(grad(489,58,522,92,Y,H,V,P,D),484,65,495,60,515,60,524,64,524,84,516,94,497,94,485,87)
  ink(rail(489,60,3,9),484,64,495,59,518,60,525,65,524,70,485,69)
  l(A,1.1,485,64,496,60,518,61)
  ink(grad(486,64,505,85,A,H,O,P),485,69,495,68,499,75,499,91,493,93,485,87)
  ink(grad(506,67,526,82,Y,O,P,V),513,74,517,69,524,69,524,84,516,91,513,89)
  ink(V,501,70,511,70,512,90,501,90)
  for(let j=0;j<3;j++)rect(503,73+5*j,7,2,j===1?C:N)
  screw(493,75);screw(518,79,.8);chips(487,79,8,6,5)
  ink(rail(497,89,0,9),494,87,517,87,517,94,513,98,498,97,494,94)
  for(let j=0;j<4;j++)l(D,2,497+4*j,94,500+4*j,89)
  lamp(490,71,1.6)
  // Station collar. A broad platform supports the two rooftop beacons.
  ink(grad(1110,48,1110,88,P,D,N),1105,46,1158,42,1195,62,1192,73,1170,72)
  ink(rail(1110,60,6,16),1072,83,1131,43,1145,45,1084,89,1073,90)
  l(D,2,1080,84,1137,46);l(Y,1,1074,82,1125,48)
  ink(grad(1080,41,1080,58,Y,M,V,D),1052,49,1139,37,1144,48,1102,58,1063,58)
  ink(rail(1048,50,25,0),1053,51,1087,51,1080,69,1076,80,1060,80,1055,64)
  l(P,1.5,1060,57,1068,71,1076,58)
  screw(1064,64);screw(1072,64)
  ink(metal(1022,0,25,0),1026,57,1045,57,1044,77,1037,83,1032,83,1027,76)
  ink(rail(1022,0,26,0),1023,66,1048,66,1048,74,1025,74)
  for(let x of [1027,1035,1043])screw(x,70,.77)
  l(H,1.4,1032,78,1038,78)
  ink(grad(1107,37,1107,55,A,H,P,V,D),935,36,1144,36,1149,41,1145,50,1092,51,1086,56,982,56,977,52,947,52,935,45)
  l(A,1.45,939,38,1144,38)
  rect(949,43,178,4,D)
  for(let j=0;j<15;j++)l(j%5===0?Y:H,3.45,989+6.75*j,51,993+6.75*j,43)
  for(let j of [946,966,980,1096,1108,1122,1141])screw(j,44,.89)
  for(let j of [956,1114]){rect(j-6,34,12,5,O);rect(j-4,34,8,3,Y)}
  rect(1013,32,44,4,D);rect(1019,31,32,2,Y)
  // Rounded pressure vessel closures, staggered below the observation deck.
  ink(grad(1154,27,1200,78,A,H,B,V,N),1159,26,1170,19,1210,17,1215,52,1210,65,1199,77,1171,76,1161,68,1159,60)
  ink(grad(1158,31,1203,32,A,H,O,V,B,D),1159,22,1197,21,1201,54,1199,61,1192,66,1169,66,1159,59)
  l(Y,1.6,1161,24,1161,57,1170,64)
  ink(rail(1156,32,42,0),1157,31,1200,31,1200,40,1157,40)
  ink(rail(1152,53,45,0),1158,53,1201,53,1197,61,1192,62,1162,62,1158,59)
  for(let j of [1164,1184,1196])screw(j,36,.9)
  ink(grad(1193,29,1258,19,Y,H,P,V,D),1194,22,1199,18,1225,18,1249,31,1266,43,1258,55,1229,62,1208,70,1194,60)
  ink(rail(1191,26,34,12),1190,29,1198,23,1227,23,1239,32,1238,45,1230,53,1192,53)
  ink(grad(1137,55,1152,96,Y,H,V,P,N),1139,47,1224,47,1244,61,1231,74,1203,87,1161,85,1144,77,1139,68)
  l(Y,1.6,1142,50,1222,50,1240,61)
  ink(rail(1134,45,10,42),1137,43,1147,42,1152,48,1152,81,1145,86,1138,83,1136,76)
  ink(rail(1201,40,14,45),1200,45,1206,41,1216,44,1217,82,1206,88,1201,87)
  l(N,2,1160,56,1194,56,1194,72,1159,72,1159,56)
  for(let x=1165;x<=1191;x+=5)l(P,2.75,x,58,x-2,70)
  for(let x of [1144,1208])for(let y of [50,77])screw(x,y,1.24)
  chips(1164,46,23,6,10);chips(1197,28,22,12,9)
  // Left underside conduit. Two insulating bands follow the cable below.
  wire(N,5,1143,82,1160,120,1201,114,1221,79)
  wire(V,1.8,1143,82,1160,120,1201,114,1221,79)
  l(H,1.5,1144,82,1148,90,1152,95,1158,99)
  ink(metal(1157,96,13,10),1157,98,1163,100,1160,107,1154,103)
  lamp(1193,65,3.5)
  // The return pipe disappears behind the existing foreground cupola.
  ink(grad(1491,43,1491,91,V,B,P,D),1475,35,1577,32,1577,73,1555,77,1536,72,1493,58)
  ink(grad(1518,44,1547,46,Y,H,V,P,D),1519,47,1543,46,1540,64,1525,64,1520,59)
  ink(rail(1516,51,30,0),1516,44,1546,44,1547,50,1542,54,1521,54,1516,50)
  screw(1524,49);screw(1540,49)
  ink(grad(1517,26,1519,42,H,M,V,P,D),1466,28,1505,33,1540,31,1578,28,1579,36,1535,40,1507,41,1476,36)
  l(H,1.35,1470,30,1506,35,1541,33,1577,30)
  chips(1548,30,11,5,4)
  for(let x of [1478,1508,1534,1568])screw(x,x===1478?33:x===1568?33:36,.9)
 }
 c.restore()
 main.save();main.globalAlpha*=f;main.drawImage(layer,0,-28);main.restore()
}
