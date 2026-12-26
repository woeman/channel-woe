// The picture tube: one full-window canvas that shows a painting either as itself or redrawn in a terminal's own hand
// (letters, dots, engraving, contour lines...). The menu, the ad breaks, the comics and the art all go through it.
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D A, B, G; uniform vec2 R, sA, sB; uniform vec4 fA, fB; // zoom, pan x, pan y, whole picture? (1) or fill (0)
uniform vec4 lA, lB; // look: style, true colour 0..1, where colour starts from the left, old-telly amount
uniform vec3 ink, paper, hot; uniform float mixT, t, burst, shade, dpr, rampRow; out vec4 o;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
vec2 place(vec2 uv, vec2 s, vec4 f, float whole){ float ra=R.x/R.y, rs=s.x/s.y; vec2 k = whole>.5 ? (rs>ra?vec2(1.,rs/ra):vec2(ra/rs,1.))/.93 : (rs>ra?vec2(ra/rs,1.):vec2(1.,rs/ra)); return (uv-.5)*k/f.x+.5+f.yz*(whole>.5?vec2(0.):(1.-k/f.x)*.5); }
vec3 tex(sampler2D T, vec2 q, float lod){ return textureLod(T,vec2(q.x,1.-q.y),lod).rgb; }
vec3 col(sampler2D T, vec2 s, vec4 f, vec2 uv, float px){ // px: how many screen pixels one sample stands for
  vec2 c=place(uv,s,f,0.); float lod=max(0.,log2(px*s.y/(R.y*f.x)));
  if(f.w<.5) return tex(T,c,lod);
  vec2 q=place(uv,s,f,1.); vec2 d=max(-q,q-1.); float out_=max(d.x,d.y);
  if(out_<0.) return tex(T,q,lod);
  // a tall poster on a wide screen: the wall behind it is the same poster, huge and printed in dots
  vec2 z=(c-.5)*.62+.5+vec2(0.,sin(t*.05)*.12); float cell=7.*dpr; vec2 g=uv*R; mat2 m=mat2(.94,-.34,.34,.94); vec2 r=m*g; vec2 cc=(floor(r/cell)+.5)*cell; vec2 b=transpose(m)*cc/R;
  vec2 zb=(place(b,s,f,0.)-.5)*.62+.5+vec2(0.,sin(t*.05)*.12); vec3 k=tex(T,zb,3.5); float L=lum(k); float dot_=smoothstep(.12,-.02,length(r-cc)/cell-.56*sqrt(1.-L*.75));
  vec3 wall=mix(k*1.05+.06,k*.28,dot_)*.62; float sh=smoothstep(.09,0.,out_); return wall*(1.-.75*sh);
}
vec3 inked(float v){ return mix(paper, v>.75?mix(ink,hot,(v-.75)*4.):mix(paper,ink,v/.75), 1.); }
vec3 look(sampler2D T, vec2 s, vec4 f, vec4 l, vec2 uv, vec2 fc){
  vec3 real; float ca=l.w*.0012; real=col(T,s,f,uv,1.); if(l.w>.05){ real.r=col(T,s,f,uv+vec2(ca,0),1.).r; real.b=col(T,s,f,uv-vec2(ca,0),1.).b; }
  if(l.y>=1.&&l.z<=0.) return real;
  int st=int(l.x+.5); vec3 v=paper; vec2 cell=vec2(11.,19.)*dpr; float key;
  if(st==0||st==7){ if(st==7) cell=vec2(17.,17.)*dpr; vec2 c=floor(fc/cell), q=fract(fc/cell); vec2 u=(c+.5)*cell/R; float L=pow(lum(col(T,s,f,u,cell.x)),.85); L=clamp(L*1.45-.03+(h(c+floor(t*3.))-.5)*.05,0.,.999); float i=floor(L*16.); float g=texture(G,vec2((i+q.x)/16.,(rampRow+1.-q.y)/2.)).r; v=paper+inked(.35+L*.65)*g; key=h(c); }
  else if(st==1){ float p=3.*dpr; vec2 c=floor(fc/p); float L=lum(col(T,s,f,(c+.5)*p/R,p)); int x=int(mod(c.x,8.)),y=int(mod(c.y,8.)); int b=0; for(int k=0;k<3;k++){ int a=(x>>k)&1, e=(y>>k)&1; b|=((a^e)<<(5-2*k))|(e<<(4-2*k)); } float th=(float(b)+.5)/64.; float q=floor(L*1.5*3.+th)/3.; v=q<.01?paper:inked(clamp(q*.8+.15,0.,1.)); key=h(floor(c/6.)); }
  else if(st==2){ float L=lum(col(T,s,f,uv,3.)); float w=6.*dpr; float a=fc.y+sin(fc.x/(60.*dpr))*9.*dpr+L*26.*dpr; float d=abs(fract(a/w)-.5)*2.; float a2=fc.x*.7+fc.y*.7; float d2=abs(fract(a2/w)-.5)*2.; float k=smoothstep(1.-L*1.35,1.-L*1.35-.25,d); k=max(k,L>.62?smoothstep(.75,.55,d2)*.9:0.); v=mix(paper,inked(.4+L*.6),k); key=n(fc/(14.*dpr)); }
  else if(st==3){ float cs=9.*dpr; mat2 m=mat2(.87,-.5,.5,.87); vec2 r=m*fc, c=(floor(r/cs)+.5)*cs; vec2 u=transpose(m)*c/R; float L=lum(col(T,s,f,u,cs)); float d=length(r-c)/cs; v=mix(paper,inked(.3+L*.75),smoothstep(.08,-.06,d-.68*sqrt(clamp(L*1.25,0.,1.)))); key=h(floor(r/cs)); }
  else if(st==4){ float p=2.*dpr; float L=lum(col(T,s,f,uv,9.)), Lx=lum(col(T,s,f,uv+vec2(p/R.x,0),9.)), Ly=lum(col(T,s,f,uv+vec2(0,p/R.y),9.)); float N=13.; float sw=t*.12; float e=abs(fract(L*N-sw)-.5)*2., g=length(vec2(Lx-L,Ly-L))*N; float ln=smoothstep(g*1.3+.02,0.,1.-e); v=paper+inked(.25+L*.8)*(ln*.95+L*.10); key=n(fc/(26.*dpr)); }
  else if(st==5){ vec2 bl=vec2(14.,14.)*dpr; vec2 c=floor(fc/bl), q=fract(fc/bl); vec3 k=col(T,s,f,(c+.5)*bl/R,bl.x); float m=max(k.r,max(k.g,k.b)); vec3 z=step(vec3(m*.62),k)*step(.10,m); float br=floor(m*4.+.6)/4.; v=mix(paper,z*(.35+br*.75),step(q.x,.88)*step(q.y,.88)); v=mix(v,v*(ink*.8+.45),.55); key=h(c); }
  else { v=paper; float rows=54., y=(1.-uv.y)*rows; for(int k=0;k<=9;k++){ float row=floor(y)+float(k); float L=lum(col(T,s,f,vec2(uv.x,1.-row/rows),7.)); float d=y-(row-L*6.); v=mix(v,paper,smoothstep(-.06,.06,d)); v=mix(v,inked(.35+L*.8),smoothstep(.17,.05,abs(d))); } key=n(fc/(20.*dpr)); }
  float edge=smoothstep(l.z-.06,l.z+.26,uv.x+(key-.5)*.12); float amt=l.y*edge*1.25; return mix(v,real,smoothstep(key*.8,key*.8+.2,amt));
}
void main(){ vec2 uv=gl_FragCoord.xy/R; float crt=mix(lA.w,lB.w,mixT); vec2 p=uv*2.-1.; p*=1.+dot(p,p)*.018*crt; vec2 u=p*.5+.5; vec2 fc=u*R;
  float tear=burst*(step(.86,n(vec2(u.y*26.,floor(t*22.))))*.12*(h(vec2(floor(t*22.),2.))-.5)); u.x+=tear;
  vec3 c; if(mixT<=0.) c=look(A,sA,fA,lA,u,fc); else if(mixT>=1.) c=look(B,sB,fB,lB,u,fc); else { float k=smoothstep(0.,1.,mixT); vec2 cc=floor(fc/(22.*dpr)); float w=smoothstep(0.,.35,k*1.35-(h(cc)*.55+(1.-u.y)*.45)); c=mix(look(A,sA,fA,lA,u,fc),look(B,sB,fB,lB,u,fc),w); c+=hot*.35*w*(1.-w)*4.*step(.5,h(cc+3.)); }
  c=mix(c,vec3(h(fc/dpr+t*61.))*mix(vec3(1.),ink*1.3,.5),burst*.72);
  c*=mix(1.,smoothstep(.78,.12,u.x)*-shade+1.,step(.001,shade)); 
  float sl=.5+.5*sin(fc.y/dpr*3.14159*.66); c*=1.-crt*.20*sl; c*=1.+crt*.05*sin(t*7.)*sin(t*3.1); float roll=fract(t*.07); c+=c*crt*.12*smoothstep(.12,0.,abs(u.y-1.+roll*1.3-.15));
  c+=(h(fc+t)-.5)*.035*(.4+crt); vec2 e=abs(p); c*=mix(1.,smoothstep(1.02,.985,e.x)*smoothstep(1.02,.98,e.y),step(.3,crt)); c*=1.-dot(p,p)*.16*(.4+crt); o=vec4(c,1.); }`;
const VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;

export const STYLES = { letters: 0, dither: 1, engrave: 2, dots: 3, contour: 4, mosaic: 5, ridges: 6, signs: 7 };
const rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16) / 255);

export class Screen {
  constructor(canvas) {
    this.c = canvas; const g = this.g = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!g) throw new Error('This browser has no WebGL2, which the pictures need.');
    const sh = (k, s) => { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
    const p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VERT)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); g.useProgram(p); g.bindVertexArray(g.createVertexArray());
    this.u = new Proxy({}, { get: (t, k) => k in t ? t[k] : (t[k] = g.getUniformLocation(p, k)) });
    this.blank = this.upload(Object.assign(document.createElement('canvas'), { width: 2, height: 2 }));
    this.a = this.b = this.slide(this.blank); this.from = 0; this.dur = 1; this.burst = 0; this.shade = 0; this.t0 = performance.now(); this.running = false; this.scale = 1;
    this.tone = { ink: '#ffb347', paper: '#0d0703', hot: '#fff0c8' }; this.now = { ...this.toneNow(1) }; this.glyphs();
    addEventListener('resize', () => this.size()); this.size();
  }
  glyphs() {
    const g = this.g, w = 32, h = 48, c = document.createElement('canvas'); c.width = w * 16; c.height = h * 2; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '50px VT323, monospace'; [..." .,:;-+=ox%WOE#@"].forEach((s, i) => x.fillText(s, i * w + w / 2, h / 2 + 2));
    x.font = '700 30px "Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif'; [..."　・一二十土王山田回風雪國夢龍鬱"].forEach((s, i) => { x.save(); x.translate(i * w + w / 2, h + h / 2); x.scale(1, 1.45); x.fillText(s, 0, 1); x.restore(); });
    if (this.G) g.deleteTexture(this.G); this.G = g.createTexture(); g.bindTexture(g.TEXTURE_2D, this.G); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
  }
  upload(img) {
    const g = this.g, x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT], [g.TEXTURE_WRAP_T, g.MIRRORED_REPEAT]]) g.texParameteri(g.TEXTURE_2D, k, v);
    return { x, w: img.width, h: img.height };
  }
  slide(tex, o = {}) { return { tex, born: performance.now(), whole: 0, style: 0, colour: [1, 1], edge: 0, telly: 0, zoom: [1.04, 1.12], pan: [0, 0, 0, 0], secs: 12, ...o }; }
  // show a picture: cuts through the cells of the screen unless ms is 0
  show(img, o, ms = 900) {
    const old = this.a; this.a = this.b; if (old !== this.a && old.tex !== this.blank && old.tex !== this.b.tex) this.g.deleteTexture(old.tex.x);
    this.b = this.slide(this.upload(img), o); this.from = performance.now(); this.dur = Math.max(1, ms); if (o.tone) this.tint(o.tone);
  }
  tint(tone) { this.prev = this.now; this.tone = tone; this.toned = performance.now(); }
  toneNow(k) { const T = this.tone, P = this.prev, m = (a, b) => a.map((v, i) => v + (b[i] - v) * k), q = { ink: rgb(T.ink), paper: rgb(T.paper), hot: rgb(T.hot) }; return P ? { ink: m(P.ink, q.ink), paper: m(P.paper, q.paper), hot: m(P.hot, q.hot) } : q; }
  fuzz(v = 1) { this.burst = v; }
  size() { const d = this.dpr = Math.min(devicePixelRatio || 1, 2) * this.scale; this.c.width = Math.max(2, innerWidth * d | 0); this.c.height = Math.max(2, innerHeight * d | 0); }
  start() { if (!this.running) { this.running = true; this.last = 0; this.slow = 0; requestAnimationFrame(t => this.draw(t)); } }
  stop() { this.running = false; }
  draw(now) {
    if (!this.running) return; requestAnimationFrame(t => this.draw(t));
    const g = this.g, u = this.u, d = this.last ? now - this.last : 16; this.last = now; now = performance.now();
    if (d > 45 && d < 400) { if (++this.slow > 40 && this.scale > .5) { this.scale *= .75; this.slow = 0; this.size(); } } else if (this.slow > 0) this.slow -= .5;
    this.burst = Math.max(0, this.burst - d / 420); g.viewport(0, 0, this.c.width, this.c.height);
    const N = this.now = this.toneNow(Math.min(1, (now - (this.toned || 0)) / 500)); if (now - (this.toned || 0) > 500) this.prev = null;
    g.uniform3fv(u.ink, N.ink); g.uniform3fv(u.paper, N.paper); g.uniform3fv(u.hot, N.hot);
    [['A', this.a], ['B', this.b]].forEach(([k, s], i) => {
      g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, s.tex.x); g.uniform1i(u[k], i); g.uniform2f(u['s' + k], s.tex.w, s.tex.h);
      const age = (now - s.born) / 1000, q = Math.min(1, age / s.secs), e = q * q * (3 - 2 * q), L = (a, b) => a + (b - a) * e, c = Math.min(1, Math.max(0, (age - (s.wait || 0)) / (s.bloom || 1.6)));
      g.uniform4f(u['f' + k], L(...s.zoom), L(s.pan[0], s.pan[2]), L(s.pan[1], s.pan[3]), s.whole ? 1 : 0); g.uniform4f(u['l' + k], s.style, s.colour[0] + (s.colour[1] - s.colour[0]) * c, s.edge, s.telly);
    });
    g.uniform1f(u.rampRow, this.b.style === 7 ? 1 : 0); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, this.G); g.uniform1i(u.G, 2);
    g.uniform2f(u.R, this.c.width, this.c.height); g.uniform1f(u.mixT, Math.min(1, (now - this.from) / this.dur)); g.uniform1f(u.t, ((now - this.t0) / 1000) % 3600); g.uniform1f(u.burst, this.burst); g.uniform1f(u.shade, this.shade); g.uniform1f(u.dpr, this.dpr);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
