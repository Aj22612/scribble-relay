(() => {
'use strict';
const C=globalThis.Cabinet;
const courtGame=typeof module!=='undefined'&&module.exports?require('./run-game'):window.RunGame;
const courtBuild=typeof module!=='undefined'&&module.exports?require('./run-build'):window.RunBuild;
C.add('hoops',{
 title:'Sunset Hoops',min:1,max:10,realtime:true,dpad:true,
 about:'Cross up a defender, attack the glass and throw it down at Sunset Pier. Pick one of 25 animals for Open Gym or a full-court game with friends.',
 ...courtGame,sanitizeBuild:courtBuild.sanitizeBuild,
 draw:(c,s,i,t)=>RunCourt.draw(c,s,i,t)
});
})();
