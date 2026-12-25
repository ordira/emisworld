(function (game) {
  'use strict';

  game.populateAlpha = function (T, kit) {
    const { moving,group,oval,bead,piece,leaf,flower,glow,ring,drop,glass,bright,petal,veins,
      cream,gold,lime,mint,ground,shadow,animations,characters }=kit;
    const { sin,cos,PI }=Math;
    const wing=new T.MeshPhongMaterial({map:veins,transparent:true,opacity:.67,depthWrite:false,
      specular:0xffffff,shininess:42,side:T.DoubleSide,emissive:0x306e65});
    const iris=new T.MeshPhongMaterial({specular:0xffffff,shininess:80});
    const patch=new T.SphereGeometry(1,18,14);
    const pointedEar=new T.ConeGeometry(.143,.321,12);
    const colors=[
      [0xc6f7a6,0x257455,0x6cc348,0xffd257],
      [0xc5ffcc,0x428666,0xff98bb,0xffedaa],
      [0x92e6ad,0x10565b,0x36b8a8,0x9affd3],
      [0xb0ffeb,0x157889,0x69d9ea,0xffef9e],
      [0x90d67b,0x345130,0x8aa742,0xf7bc56],
      [0xc0ffef,0x438489,0xabc6fd,0xfff5ed],
      [0xc6ec97,0x546740,0xffe9a2,0xffb954]
    ];
    const sides=[-1,1];
    function inhabitant(id,site,x,y,z,yaw,scale,isPet){
      const root=group(moving,x,y,z);
      root.scale.setScalar(scale);root.rotation.y=yaw;
      const actor={root,id,site,isPet,scale,react:0};
      characters.push(actor);
      if(id!=='traveler'&&site!==3&&site!==8){
        const floor=[4.16,4.07,7.07,0,ground(x,z)+.05,ground(x,z)+.05,15.07,27.07][site];
        shadow(x,floor,z,scale*(isPet?1.44:1.11));
      }
      animations.push((t,dt)=>{
        actor.react=Math.max(0,actor.react-dt);
        const jump=sin(actor.react*PI);
        root.position.y=y+scale*(jump*.45+(isPet ? .02 : .11)*sin(2*t+x));
        root.rotation.y=yaw+.17*sin(t*1.24+z)+jump*.28;
        root.rotation.z=.037*sin(t*1.68+x)+jump*.13;
      });
      return actor;
    }
    function face(head,x,y,z,size,phase){
      const eyes=group(head,0,y,z);
      for(const s of sides){
        const eye=group(eyes,s*x,0,0);
        eye.rotation.y=s*.28;eye.scale.setScalar(size);
        oval(eye,0xf6ffdf,0,0,0,1,1.24,.45);
        piece(eye,patch,0x174244,0,0,.16,.86,1.17,.53,iris);
        oval(eye,0x4cad89,0,-.46,.56,.56,.53,.14);
        oval(eye,0x09202b,0,.17,.61,.55,.78,.22);
        bead(eye,0xffffff,-.29,.56,.83,.275,.28,.16,bright);
        bead(eye,cream,.39,-.35,.77,.13,.13,.105,bright);
        bead(head,0xff9a99,s*x*1.5,y-size*1.06,z-size*.56,size*.76,size*.36,size*.26);
      }
      animations.push(t=>{eyes.scale.y=1-.94*Math.pow(Math.max(0,cos(t*1.67+phase)),130);});
    }
    function fairy(id,site,kind,x,y,z,yaw=0,scale=1,elder=false){
      const {root}=inhabitant(id,site,x,y,z,yaw,scale,false);
      const [skin,hair,dress,accent]=colors[kind];
      const head=group(root,0,.99,0);
      piece(head,patch,skin,0,0,0,.41,.386,.374);
      face(head,.151,-.026,.335,.078,x);
      oval(head,0x913f50,0,-.153,.35,.062,.028,.016);
      oval(head,0xff9393,0,-.163,.357,.04,.012,.012);
      bead(head,skin,0,-.098,.368,.026,.022,.023);
      oval(head,hair,0,.128,-.064,.443,.354,.4);
      for(let j=-2;j<=2;j++){
        const a=j*.54;
        oval(head,j%2?hair:dress,sin(a)*.318,.26+.024*cos(j*2),cos(a)*.284,.138,.22,.103).rotation.z=-.38+j*.26;
      }
      for(const s of sides){
        const ear=leaf(head,skin,s*.34,-.074,0,.099,.288,0,.16);
        ear.rotation.z=-s*1.08;
        for(let j=0;j<3;j++) bead(head,cream,s*(.216+j*.032),-.076+.021*sin(j*3.8),.302-.024*j,.012,.011,.011,bright);
        bead(head,accent,s*.44,-.056,.049,.036,.056,.036,bright);
        oval(head,hair,s*.372,.12,.103,.079,.242,.105).rotation.z=s*.16;
        leaf(head,dress,s*.015,.422,0,.124,kind===2 ? .32 : .42,0,.28).rotation.z=-s*.84;
        if(kind===1||kind===5) oval(head,hair,s*.373,-.135,-.092,.115,.33,.144).rotation.z=s*.15;
        if(kind===2||kind===4) leaf(root,accent,s*.184,.565,.053,.072,.28,0,.34).rotation.z=-s*1.08;
        const arm=group(root,s*.182,.599,0);
        oval(arm,skin,s*.044,-.153,0,.076,.211,.079).rotation.z=s*.39;
        bead(arm,skin,s*.128,-.325,.018,.083,.094,.085);
        if(id==='lulu'&&site===2&&s===1){
          const cup=group(root);
          piece(cup,drop,mint,0,0,0,.092,.092,.092,glass);
          bead(cup,lime,0,0,0,.081,.067,.081,bright);
          glow(cup,lime,0,0,0,.42);
          animations.push(t=>{
            const sip=Math.max(0,sin(t*1.19))**2;
            arm.rotation.x=-1.31-.62*sip;
            arm.rotation.z=-.28-.24*sip;
            cup.position.set(.219-.107*sip,.601+.177*sip,.369+.061*sip);
            cup.rotation.x=-.82*sip;
            head.rotation.x=-.17*sip;
          });
        }else if(site===7){
          animations.push(t=>{arm.rotation.z=s*(1.16+.17*sin(t));head.rotation.x=-.37+.11*sin(t);});
        }else if(id==='yami'&&site===0&&s===-1){
          animations.push(t=>{arm.rotation.z=-(Math.max(0,cos(t*.74))**2)*(1.73+.36*sin(t*9));});
        }
        oval(root,skin,s*.112,.171,0,.076,.15,.08);
        oval(root,hair,s*.117,.06,.042,.099,.078,.143);
        const fan=group(root,s*.087,.62,-.17);
        for(const top of [false,true]){
          const length=(top?1.17:.79)*(kind===2?1.29:1),width=kind===2 ? .122 : .216;
          const l=piece(fan,petal,top?0xa6fff1:0xceffad,0,0,0,width,length,.32,wing);
          const angle=top ? .91 : 1.98;
          l.rotation.z=-s*angle;
          for(let j=1;j<=5;j++){
            const u=j*.197;
            const k=j===5 ? .032 : .015;
            bead(fan,cream,s*length*sin(angle)*u,length*cos(angle)*u,-.108*u*u,k,k,k,bright);
          }
        }
        animations.push(t=>{fan.rotation.y=s*(.23+.39*sin(t*9+x));});
      }
      oval(root,dress,0,.464,0,.214,.284,.173);
      for(let j=0;j<9;j++){
        const l=leaf(root,j%2?dress:hair,0,.51,0,.117,.372,j*2*PI/9,2.31,petal);
        l.scale.z=.22;
      }
      ring(root,accent,0,.49,0,.21).rotation.x=PI/2;
      oval(root,mint,0,.565,.176,.064,.075,.049,bright);
      glow(root,lime,0,.56,.198,.38);
      if(kind===1||kind===3||elder) flower(head,-.23,.35,.21,.181,accent,7).rotation.x=1.02;
      if(kind===0) flower(head,.279,.313,.276,.135,0xffdda0,6).rotation.x=1.15;
      if(kind===4) for(const s of sides) ring(head,gold,s*.154,-.019,.389,.128);
      if(elder){
        for(let i=-2;i<=2;i++) leaf(head,accent,i*.095,.37,0,.072,.37-.075*Math.abs(i),0,.17).rotation.z=-i*.26;
        if(kind===6) for(let j=-2;j<=2;j++) oval(head,cream,j*.075,-.307,.288,.077,.248-.048*Math.abs(j),.061);
        oval(root,0x9b6835,.413,.59,.122,.027,.688,.027);
        bead(root,accent,.413,1.27,.122,.083,.14,.083,bright);
      }
      animations.push(t=>{head.rotation.z=.085*sin(t*1.6+z);head.rotation.y=.14*sin(t+x);});
      return root;
    }
    function pet(id,site,x,y,z,yaw=0,scale=1){
      const {root}=inhabitant(id,site,x,y,z,yaw,scale,true);
      const fish=id==='fish',turtle=id==='turtle',deer=id==='deer',fox=id==='fox',dragon=id==='dragon';
      const c={bunny:0x96edbd,dragon:0x74d26c,cat:0x82be62,deer:0xbce691,fish:0x62e6dd,turtle:0x9ac47b,fox:0xc2fff0}[id];
      const belly=0xfff5d6,h=deer ? .49 : .275;
      const head=group(root,0,turtle ? .37 : h+.232,turtle ? .49 : .255);
      oval(head,c,0,0,0,.33,.29,.281);
      face(head,.122,-.013,.25,.059,z);
      bead(head,belly,0,-.108,.262,.108,.062,.033);
      bead(head,0x554741,0,-.079,.298,.034,.023,.022);
      oval(root,c,0,h,-.099,.325,.283,.42);
      oval(root,belly,0,h-.04,.102,.266,.218,.192);
      for(const s of sides){
        if(!fish){
          for(const k of sides) oval(root,s===k?c:belly,s*.203,h*.46,k*.21-.057,.097,h*.59,.117);
        }
        if(id==='bunny'){
          const ear=group(head,s*.136,.185,0);ear.rotation.z=-s*.31;
          oval(ear,0x48b777,0,.213,0,.11,.304,.083);
          oval(ear,0xd5f99c,0,.22,.033,.076,.242,.061);
          animations.push(t=>{ear.rotation.x=.19*sin(t*3.8+s);});
        }else if(deer||dragon){
          oval(head,gold,s*.158,.32,-.024,.033,.2,.03).rotation.z=-s*.32;
          leaf(head,lime,s*.18,.37,0,.06,.225,s*1.5,1.1);
          oval(head,c,s*.29,.14,0,.068,.167,.052).rotation.z=-s*.96;
          for(let i=0;i<4;i++) bead(root,cream,s*.3,h+.08,-i*.08,.026,.026,.026,bright);
          if(dragon) leaf(root,0x76d44f,s*.22,h+.09,-.08,.17,.41,s*1.2,.9,petal);
        }else if(fox||id==='cat'){
          const ear=piece(head,pointedEar,c,s*.209,.269,0,.97);
          ear.rotation.z=-s*.21;
          oval(head,0xffb9c1,s*.21,.241,.069,.067,.108,.039).rotation.z=-s*.21;
          for(let k=0;k<2;k++) bead(head,cream,s*.277,-.088-k*.04,.145,.126,.009,.01);
          if(fox) oval(root,mint,s*.251,.44,-.398,.131,.375,.18).rotation.z=-s*.63;
        }else if(fish) leaf(root,mint,s*.24,h,0,.19,.3,s*1.5,1.16,petal);
      }
      if(turtle){
        oval(root,0x42845b,0,.396,-.124,.464,.293,.49);
        for(let j=0;j<5;j++) flower(root,.235*sin(j*2.4),.682,-.12+.236*cos(j*2.4),.18,j%2?0xffafc8:cream,5);
        for(let j=0;j<6;j++) leaf(root,lime,0,.66,-.14,.062,.251,j*1.04,.74);
      }else if(fish){
        piece(root,patch,mint,0,.36,0,.68,.68,.68,glass);
        for(let j=0;j<3;j++) piece(root,drop,mint,.21+j*.091,.79+j*.18,.19,.084,.084,.084,glass);
      }else{
        leaf(head,0x50b944,0,.21,0,.083,.279,1.49,.84);
        leaf(head,lime,0,.21,0,.067,.19,-1.46,.72);
        if(!fox) bead(root,cream,0,h+.084,-.509,.146);
        if(dragon) flower(root,0,h+.17,-.55,.16,0xffaa84,7);
        if(id==='cat') for(const s of sides){
          bead(root,cream,s*.18,.583,-.27,.045,.096,.045);
          oval(root,0xff978f,s*.18,.675,-.27,.12,.081,.119);
        }
      }
      animations.push(t=>{
        head.rotation.z=.11*sin(t*1.9+x);root.rotation.x=.046*sin(t*3.3);
        if(fish||dragon) root.position.y+=.124*sin(t*2);
        if(id==='bunny') root.position.y+=.23*Math.max(0,cos(t*1.72))**6;
        if(turtle) root.rotation.y+=.31*sin(t*.68);
      });
    }
    fairy('yami',0,0,-4.98,4.57,30.29,.16,1.21);
    pet('bunny',0,-3.52,4.17,30.74,-.35,1.22);
    fairy('moki',1,4,-15.6,4.36,7.3,.32,1.16);
    pet('cat',1,-14.1,4.1,7.16,-.2,1.23);
    fairy('lulu',2,3,14.6,8.19,1.22,.15,1.13);
    fairy('flora',2,1,11.67,7.33,5.58,.48);
    fairy('yami',2,0,17.76,7.47,5.55,-.68);
    fairy('lulu',3,3,5.09,.78,13.83,-.49,1.05);
    pet('fish',3,3.58,.79,14.48,-.12);
    fairy('nori',4,5,-26.5,1.57,-7,.23,1.19);
    pet('fox',4,-24.52,ground(-24.52,-7.38),-7.38,-.38,1.25);
    fairy('flora',5,1,17.45,1.62,21.83,.14,1.13);
    pet('turtle',5,19.21,ground(19.21,22)+.08,22,-.76,1.36);
    pet('bunny',5,16.1,ground(16.1,21.5),21.5,.71,1.13);
    pet('cat',5,21.45,ground(21.45,20),20,-.75);
    fairy('zevi',6,2,19.3,15.74,-13,.42,1.17);
    pet('dragon',6,22.25,16.09,-12.93,-.3,1.17);
    fairy('nori',7,5,-19.22,28.23,-21.45,.3,1.13);
    pet('deer',7,-16.97,27.44,-20.49,-.43,1.22);
    for(let i=0;i<7;i++){
      const a=(i-3)*.77;
      fairy(['flora','lulu','zevi','elvin','moki','nori','yami'][i],8,[1,3,2,6,4,5,0][i],
        sin(a)*4.44,33.42,-4-cos(a)*4.44,-a,i===3?1.43:1.08,true);
    }
    for(let i=0;i<10;i++){
      const root=fairy('traveler',1,i%6,0,5+i*1.33,0,0,.78);
      animations.push(t=>{
        const a=t*.13+i*2.4;
        root.position.x=sin(a)*15;
        root.position.z=cos(a)*12-3;
        root.rotation.y=a+PI/2;
      });
    }
  };
})(window.GHIBLI_RPG);
