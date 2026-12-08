/* Fixed WebGL nebula behind the whole page (from option A), with depth:
   the cloud, far stars and near stars shift by different amounts with the pointer and with scroll. */
(() => {
  const cv = document.getElementById('nebula');
  const gl = cv && cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float sc;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*n(p);p=R*p*2.02;a*=.5;}return v;}
float stars(vec2 uv,float dens,float th,float tw){vec2 sp=uv*dens;vec2 id=floor(sp);vec2 fp=fract(sp)-.5;float rn=h(id);
  return step(th,rn)*smoothstep(.14,0.,length(fp-(vec2(h(id+3.),h(id+7.))-.5)*.6))*(.55+.45*sin(t*tw+rn*80.));}
void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;vec2 mm=(m-.5)*vec2(r.x/r.y,1.);float tt=t*.045;
vec2 u0=uv-mm*.04+vec2(0.,sc*.18);
vec2 q=vec2(fbm(u0*1.5+tt),fbm(u0*1.5-tt+5.2));
vec2 w=vec2(fbm(u0*1.3+2.*q+vec2(1.7,9.2)+tt*1.4+mm*.45),fbm(u0*1.3+2.*q+vec2(8.3,2.8)-tt));
float f=fbm(u0*1.15+2.4*w);
vec3 ink=vec3(.043,.055,.133),neb=vec3(.086,.125,.353),vio=vec3(.231,.165,.447),gold=vec3(.804,.667,.4);
vec3 c=mix(ink,neb,smoothstep(.28,.78,f));
c=mix(c,vio*1.25,smoothstep(.5,1.,length(w)*.72)*.85);
c+=gold*pow(smoothstep(.55,1.,f*q.x*1.7),3.)*.35;
float d=length(uv-mm);c+=mix(vio,gold,.35)*.10*exp(-d*d*4.);
c*=1.-.55*smoothstep(.35,1.4,length(uv*vec2(.75,1.)));
vec3 sc1=mix(vec3(.95,.92,.86),gold,.35);
c+=sc1*stars(uv-mm*.10+vec2(0.,sc*.35),85.,.982,1.7)*.8;
c+=sc1*stars(uv-mm*.24+vec2(0.,sc*.7),38.,.988,1.1);
gl_FragColor=vec4(c,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm'), uS = gl.getUniformLocation(pr, 'sc');
  const mouse = { x: .6, y: .55 }, tgt = { x: .6, y: .55 };
  addEventListener('pointermove', e => { tgt.x = e.clientX / innerWidth; tgt.y = 1 - e.clientY / innerHeight; }, { passive: true });
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5) * (innerWidth < 760 ? .55 : .7);
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, cv.width, cv.height);
  };
  size(); addEventListener('resize', size);
  let raf = 0, scr = 0;
  const t0 = performance.now();
  const frame = now => {
    mouse.x += (tgt.x - mouse.x) * .045; mouse.y += (tgt.y - mouse.y) * .045;
    scr += (scrollY / innerHeight - scr) * .08;
    gl.uniform1f(uT, (now - t0) / 1000 + 20); gl.uniform2f(uM, mouse.x, mouse.y); gl.uniform1f(uS, scr);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = RM ? 0 : requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  if (RM) addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); raf = 0; if (!document.hidden) raf = requestAnimationFrame(frame); });
})();
