"use strict";
/* ---------- sounds (made in the browser, no audio files) ----------
   One instrument: a soft mallet note (pure tone + a quiet octave, quick fade) sent through a gentle low-pass and a faint echo.
   Everything passes one master volume, so the slider and mute in Settings control every sound. */
const SND={ctx:null,out:null,wet:null,played:false,demo:false,
  get(){const st=S.settings;if(st.sound===false||!(st.vol>0))return null;
    try{if(!this.ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;const c=this.ctx=new AC();
        const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=14;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.25;
        const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;lp.Q.value=.3;
        this.out=c.createGain();this.out.connect(lp);lp.connect(comp);comp.connect(c.destination);
        /* faint echo for a sense of space */
        const d=c.createDelay(.5),fb=c.createGain(),w=this.wet=c.createGain();d.delayTime.value=.11;fb.gain.value=.24;w.gain.value=.16;
        w.connect(d);d.connect(fb);fb.connect(d);d.connect(lp)}
      this.out.gain.value=Math.pow(st.vol??.7,1.6);if(this.ctx.state==='suspended')this.ctx.resume();return this.ctx}catch(e){return null}},
  /* one mallet note: f Hz, starts t0 s from now, lasts d s, loudness v (0–1) */
  note(f,t0,d,v,echo){const c=this.ctx,now=c.currentTime+t0;[[1,1],[2,.22],[3.01,.06]].forEach(([m,a])=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*m;
      g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*a),now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+d/(m>1?1.8:1));
      o.connect(g);g.connect(this.out);if(echo&&m===1)g.connect(this.wet);o.start(now);o.stop(now+d+.05)})},
  /* soft felt tap: a very short low note */
  tap(t0,f,v){const c=this.ctx,now=c.currentTime+t0;const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(f*.6,now+.05);
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(v,now+.004);g.gain.exponentialRampToValueAtTime(.0001,now+.06);o.connect(g);g.connect(this.out);o.start(now);o.stop(now+.08)},
  play(kind){this.played=true;if(!this.demo&&FX.cele[kind])FX.burst(FX.cele[kind]);
    if(kind==='on'||kind==='lecture'||kind==='chapter'||kind==='alarm')try{navigator.vibrate&&navigator.vibrate(kind==='on'?8:kind==='alarm'?[220,120,220,120,220]:[12,40,18])}catch(e){}
    const c=this.get();if(!c)return;const N=(f,t,d,v,e)=>this.note(f,t,d,v,e),T=(t,f,v)=>this.tap(t,f,v);
    /* notes used: a calm major pentatonic around C5 */
    const C5=523.25,D5=587.33,E5=659.25,G5=783.99,A5=880,C6=1046.5,D6=1174.7,E6=1318.5,G6=1568;
    try{switch(kind){
      case 'tap':T(0,420,.10);break;
      case 'nav':T(0,360,.09);N(G5,.01,.12,.035);break;
      case 'open':T(0,300,.08);N(E5,.02,.16,.04);break;
      case 'close':T(0,260,.08);break;
      case 'up':T(0,480,.08);N(A5,0,.08,.03);break;
      case 'down':T(0,380,.08);N(E5,0,.08,.03);break;
      case 'on':T(0,520,.08);N(E5,0,.16,.09);N(A5,.07,.26,.10,1);break;
      case 'off':T(0,340,.08);N(A5,0,.12,.05);N(E5,.06,.18,.05);break;
      case 'rev':N(D5,0,.3,.09);N(A5,.09,.3,.09);N(D6,.18,.5,.08,1);break;
      case 'add':N(G5,0,.18,.07);N(C6,.07,.26,.07,1);break;
      case 'remove':N(E5,0,.12,.06);N(C5,.07,.2,.06);break;
      case 'save':N(C6,0,.2,.06);N(G6,.08,.34,.05,1);break;
      case 'err':N(277.2,0,.2,.09);N(261.6,.14,.3,.09);break;
      case 'lecture':[C5,E5,G5,C6].forEach((f,i)=>N(f,i*.08,.5,.09,i===3));break;
      case 'chapter':[C5,G5].forEach(f=>N(f,0,.9,.06));[C5,E5,G5,C6,E6,G6].forEach((f,i)=>N(f,.12+i*.09,.7,.085,1));N(C6*2,.75,.9,.03,1);break;
      case 'test':[E5,G5,C6].forEach(f=>N(f,0,.9,.06,1));N(E6,.2,.8,.07,1);N(G6,.36,1,.06,1);break;
      case 'milestone':[D5,A5].forEach(f=>N(f,0,1.1,.05));[D5,E5,A5,D6,E6,A5*2].forEach((f,i)=>N(f,.1+i*.1,.8,.085,1));[D6,A5*2].forEach(f=>N(f,.85,1.3,.05,1));break;
      /* timer alarm: three clear double-chimes, about 3 seconds, louder than UI sounds */
      case 'alarm':[0,1,2].forEach(k=>{N(A5,k*1.0,.5,.26,1);N(E6,k*1.0+.2,.7,.24,1)});break;
      /* break over / break reminder: one gentle rising pair */
      case 'breakend':N(G5,0,.5,.16,1);N(D6,.22,.8,.16,1);break;
    }}catch(e){}}};
