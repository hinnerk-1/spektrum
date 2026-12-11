"use strict";

const plotColors={
  radio:"#7898c7", microwave:"#6ab8c7", infrared:"#dc8f76", visible:"#f5f18e",
  ultraviolet:"#a097e5", xray:"#91aee7", gamma:"#d9a1d2"
};

function lightColor(nm) {
  const anchors=[[380,"#784bf2"],[430,"#6657ff"],[460,"#397fff"],[490,"#34d9ea"],[520,"#44dc78"],
    [565,"#b2ed54"],[585,"#ffe06a"],[615,"#ff9b52"],[650,"#f96058"],[750,"#bd4a61"]];
  const upper=anchors.findIndex(([limit])=>limit>=nm);
  if(upper<=0) return anchors[upper===0 ? 0 : anchors.length-1][1];
  const [a,low]=anchors[upper-1];
  const [b,high]=anchors[upper];
  const fraction=(nm-a)/(b-a);
  const channels=[1,3,5].map(offset=>{
    const from=parseInt(low.slice(offset,offset+2),16);
    const to=parseInt(high.slice(offset,offset+2),16);
    return Math.round(from+(to-from)*fraction);
  });
  return "rgb("+channels.join(",")+")";
}

function drawWave(canvas, position, color, degrees, phase) {
  const ctx = canvas.getContext("2d");
  const {width, height} = canvas.getBoundingClientRect();
  const ratio = Math.min(3, devicePixelRatio);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.scale(ratio, ratio);
  const angle = degrees * Math.PI / 180;
  const amplitude = height * .32;
  const middle = height * .56;
  const margin = amplitude * .53;
  const span = width - 2 * margin;
  const cycles = 2.5 + 5 * ((position - 3) / 18) ** 1.5;
  const period = span / cycles;
  const orange = "#ffc08f";

  // Zwei senkrechte Feldachsen, gemeinsam um die Ausbreitungsachse gedreht.
  function project(x, magnetic) {
    const field = amplitude * Math.sin(2 * Math.PI * (x / period - phase));
    const rotation = angle + (magnetic ? Math.PI/2 : 0);
    return [margin + x + field * Math.sin(rotation) * Math.min(.48, period * .14 / amplitude),
            middle - field * Math.cos(rotation)];
  }
  function line(a, b, ink, weight=1) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.strokeStyle = ink;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  for (let x=margin; x<=width-margin; x+=span/18) {
    line([x,32],[x,height-8],"#253046");
  }
  line([margin,middle],[width-margin,middle],"#8698b7");
  for (const magnetic of [true,false]) {
    const ink = magnetic ? orange : color;
    ctx.globalAlpha = .32;
    for (let x=0; x<span; x+=period/24) {
      line([margin+x,middle],project(x,magnetic),ink);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    for (let x=0; x<=span; x+=.5) ctx.lineTo(...project(x,magnetic));
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = ink;
    ctx.shadowBlur = 9;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }
  const first = project(period * (.25 + phase),false);
  const second = project(period * (1.25 + phase),false);
  for (const crest of [first,second]) {
    line([crest[0],22],crest,"#b7c8df");
    line([crest[0],17],[crest[0],26],"#e3efff",2);
  }
  line([first[0],21],[second[0],21],"#e3efff");
  ctx.font = "600 15px system-ui";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f3f6ff";
  ctx.fillText("λ",(first[0]+second[0])/2,15);
}

function drawBand(canvas, areas, layer, position, lambdaAt) {
  const ctx=canvas.getContext("2d");
  const w=canvas.width;
  const h=canvas.height;
  const px=exponent=>(exponent-3)*w/18;
  ctx.fillStyle="#151d2b";
  ctx.fillRect(0,0,w,h);
  if(layer==="ion") {
    const threshold=Math.log10(10/4.135667696e-15);
    ctx.fillStyle="#416f90";
    ctx.fillRect(0,0,px(threshold),h);
    ctx.fillStyle="#aa5579";
    ctx.fillRect(px(threshold),0,w-px(threshold),h);
  } else if (layer==="air") {
    const passes=[[6,7.35,.48],[7.35,10.05,.94],[10.05,11.02,.52],[11.3,11.85,.33],
      [12.6,12.88,.59],[13.17,13.53,.62],[13.84,14.04,.55],[14.25,14.5,.51],[14.55,14.98,.96]];
    ctx.fillStyle="#253045";
    ctx.fillRect(0,0,w,h);
    for(const [from,to,alpha] of passes) {
      const strip=ctx.createLinearGradient(px(from),0,px(to),0);
      strip.addColorStop(0,"#253045");
      strip.addColorStop(.16,"rgba(127,221,210,"+alpha+")");
      strip.addColorStop(.84,"rgba(127,221,210,"+alpha+")");
      strip.addColorStop(1,"#253045");
      ctx.fillStyle=strip;
      ctx.fillRect(px(from),0,px(to)-px(from)+1,h);
    }
  } else {
    areas.forEach((area,index)=>{
      const from=px(area.start);
      const to=px(areas[index+1]?.start ?? 21);
      const gradient=ctx.createLinearGradient(0,0,0,h);
      gradient.addColorStop(0,plotColors[area.id]);
      gradient.addColorStop(1,"#28334e");
      ctx.fillStyle=gradient;
      ctx.fillRect(from,0,to-from+1,h);
      if(area.id==="visible") {
        for(let x=from;x<to;x+=.6) {
          ctx.fillStyle=lightColor(lambdaAt(3+x/w*18)*1e9);
          ctx.fillRect(x,0,1.2,h);
        }
      }
    });
  }
  ctx.lineWidth=1;
  ctx.strokeStyle="#10152490";
  areas.slice(1).forEach(area=>{
    const x=px(area.start);
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x,h);
    ctx.stroke();
  });
  const x=px(position);
  const glow=ctx.createLinearGradient(x-14,0,x+14,0);
  glow.addColorStop(0,"#ffffff00");
  glow.addColorStop(.5,"#ffffff6b");
  glow.addColorStop(1,"#ffffff00");
  ctx.fillStyle=glow;
  ctx.fillRect(x-14,0,28,h);
}

function drawPrism(canvas, wavelength, progress) {
  const ctx=canvas.getContext("2d");
  const w=canvas.width;
  const h=canvas.height;
  ctx.fillStyle="#101727";
  ctx.fillRect(0,0,w,h);
  ctx.strokeStyle="#31405b";
  ctx.lineWidth=1;
  for(let x=0;x<w;x+=21) {
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x,h);
    ctx.stroke();
  }
  for(let y=0;y<h;y+=21) {
    ctx.beginPath();
    ctx.moveTo(0,y);
    ctx.lineTo(w,y);
    ctx.stroke();
  }
  function ray(x1,y1,x2,y2,color,width,blur) {
    ctx.beginPath();
    ctx.moveTo(x1,y1);
    ctx.lineTo(x2,y2);
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.shadowColor=color;
    ctx.shadowBlur=blur;
    ctx.stroke();
    ctx.shadowBlur=0;
  }
  const glass=ctx.createLinearGradient(190,40,360,195);
  glass.addColorStop(0,"#768db76b");
  glass.addColorStop(.6,"#3d60835b");
  glass.addColorStop(1,"#9f81b77d");
  ctx.beginPath();
  ctx.moveTo(275,28);
  ctx.lineTo(367,188);
  ctx.lineTo(181,188);
  ctx.closePath();
  ctx.fillStyle=glass;
  ctx.fill();
  ctx.strokeStyle="#a5bbd5";
  ctx.lineWidth=2;
  ctx.stroke();

  ray(16,92,238,92,"#e8f4ff",3,14);
  ray(238,92,332,127,"#e8f4ff",2,9);
  for(let i=0;i<38;i++) {
    const nm=380+i*10;
    const target=205-(nm-380)*.15;
    ctx.globalAlpha=.68;
    ray(332,127,332+280*progress,127+(target-127)*progress,lightColor(nm),2,3);
  }
  ctx.globalAlpha=1;
  const chosenY=205-(wavelength-380)*.15;
  ray(332,127,332+280*progress,127+(chosenY-127)*progress,lightColor(wavelength),3,9);
  ctx.fillStyle="#d7e4f6";
  ctx.font="500 15px system-ui";
  ctx.fillText("Weißes Licht",24,72);
  if(progress>.9) ctx.fillText(wavelength+" nm",524,126);
}

function drawExample(canvas, id, label) {
  const ctx=canvas.getContext("2d");
  const w=canvas.width;
  const h=canvas.height;
  const color=plotColors[id];
  const gradient=ctx.createRadialGradient(253,102,2,245,110,282);
  gradient.addColorStop(0,"#304159");
  gradient.addColorStop(1,"#11192a");
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle="#b6cee32b";
  for(let x=12;x<w;x+=18) {
    for(let y=12;y<h;y+=18) ctx.fillRect(x,y,1,1);
  }
  function line(points,stroke=color,width=3) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point=>ctx.lineTo(...point));
    ctx.strokeStyle=stroke;
    ctx.lineWidth=width;
    ctx.lineJoin="round";
    ctx.lineCap="round";
    ctx.stroke();
  }
  function rect(x,y,width,height,fill,edge=color,radius=8) {
    ctx.beginPath();
    ctx.roundRect(x,y,width,height,radius);
    ctx.fillStyle=fill;
    ctx.fill();
    ctx.strokeStyle=edge;
    ctx.lineWidth=2;
    ctx.stroke();
  }
  function arc(x,y,r,start,end,stroke=color,width=3) {
    ctx.beginPath();
    ctx.arc(x,y,r,start,end);
    ctx.strokeStyle=stroke;
    ctx.lineWidth=width;
    ctx.stroke();
  }
  const deep="#172639";
  const pale="#dce8f8";
  if(id==="radio") {
    rect(120,103,257,72,deep);
    line([[350,103],[316,35],[298,27]],pale);
    rect(148,119,123,17,"#355d73",color,4);
    for(let x=155;x<269;x+=10) line([[x,122],[x,129]],pale,1);
    arc(324,138,20,0,Math.PI*2,pale);
    arc(324,138,7,0,Math.PI*2);
    for(let r=15;r<54;r+=12) arc(300,33,r,-2.62,-.54);
  } else if(id==="microwave") {
    rect(107,62,282,113,deep);
    rect(124,76,174,79,"#284054");
    rect(313,77,59,31,"#111c2a");
    arc(342,130,13,0,Math.PI*2,pale);
    arc(210,119,28,.2,Math.PI-.2);
    for(let i=0;i<3;i++) {
      const y=97+i*10;
      line([[176,y],[185,y-4],[194,y+4],[203,y-4],[212,y]],pale,1);
    }
  } else if(id==="infrared") {
    rect(144,54,213,122,deep);
    rect(163,68,176,90,"#594c84");
    const heat=ctx.createRadialGradient(250,109,3,250,109,74);
    heat.addColorStop(0,"#fff4aa");
    heat.addColorStop(.34,"#eeb357");
    heat.addColorStop(.68,"#c55779");
    heat.addColorStop(1,"#51498200");
    ctx.fillStyle=heat;
    ctx.fillRect(165,69,173,88);
    line([[250,92],[250,132]],pale,1);
    line([[230,112],[270,112]],pale,1);
  } else if(id==="visible") {
    for(let i=0;i<8;i++) arc(250,174,106-i*9,Math.PI,2*Math.PI,lightColor(650-i*37),7);
    line([[115,161],[139,151],[149,156]],pale,3);
    line([[352,155],[366,147],[386,159]],pale,3);
  } else if(id==="ultraviolet") {
    arc(155,74,28,0,Math.PI*2,"#f7d58d",4);
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      line([[155+Math.cos(angle)*36,74+Math.sin(angle)*36],[155+Math.cos(angle)*46,74+Math.sin(angle)*46]],"#f7d58d");
    }
    rect(235,68,89,101,"#514e78");
    rect(254,44,52,24,color);
    rect(249,100,61,40,"#e0daf6",pale,4);
    ctx.fillStyle=deep;
    ctx.font="700 18px system-ui";
    ctx.fillText("UV",266,125);
  } else if(id==="xray") {
    rect(148,34,205,147,"#213959");
    line([[251,166],[251,138],[239,117],[233,88],[222,64],[216,70],[219,93],[212,99],[200,90],[194,98],[205,123],[220,140],[222,166]],pale,5);
    line([[241,114],[247,68],[255,52],[262,65],[261,101],[272,72],[283,64],[288,71],[280,109],[291,96],[300,96],[299,107],[283,138],[276,166]],pale,4);
  } else {
    line([[144,174],[144,139],[168,139],[168,84],[212,56],[246,56],[246,95],[218,95],[218,151]],pale,6);
    rect(226,85,40,29,deep);
    line([[249,115],[270,144],[292,158]],color,2);
    line([[241,115],[247,146],[292,158]],color,2);
    line([[155,174],[360,174]],pale,4);
    rect(264,149,82,17,"#445377",pale,7);
    arc(293,157,8,0,Math.PI*2,color,2);
  }
  ctx.font="600 15px system-ui";
  ctx.fillStyle="#e9f2ff";
  ctx.fillText(label,18,h-20);
}
