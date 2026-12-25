// The stage, copied from the Nuhuh prototype (design/proto/stage.js): one shader, every light is an app, the dark shape is Nuhuh.
// Site change: the figure is placed by ctr (canvas px, from bottom-left) and unit (px per screen width of the app), so a desktop can frame him.
const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
const FRAG = `
precision highp float;
uniform vec2 res, ctr; uniform float t, unit;
uniform sampler2D body, head;      // R solid shape, G the same shape blurred, B hair and edges that catch light
uniform vec3 glow; uniform float light, sun;      // the app in front of you: colour, brightness, size
uniform float shift, drop, lean, tilt; uniform vec2 nod;   // where he stands and how he holds his head
uniform float flood, sky, front, lift;   // light takes the screen; door .. night sky; sun stands in front of him
uniform vec4 suns[5]; uniform vec3 tint[5];       // the horizon: x, radius, strength, height
uniform sampler2D letters; uniform float word; uniform vec4 wbox; uniform vec2 lamp;   // a word made of light behind him: R sharp, G soft; its box; where the lamp hangs

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
const vec2 PIVOT = vec2(0.,-.12);
vec2 uvOf(vec2 q){ return vec2(q.x/1.6 + .5, .5 - q.y/2.4); }
vec4 fig(vec2 p){
  vec2 q = (p - PIVOT - vec2(shift,-drop))/lean + PIVOT;
  vec2 h = q - vec2(0.,.10); float c=cos(tilt), s=sin(tilt);
  h = mat2(c,-s,s,c)*h - vec2(nod.x,-nod.y) + vec2(0.,.10);
  vec4 b = texture2D(body, uvOf(q)), k = texture2D(head, uvOf(h));
  return vec4(max(b.r,k.r), max(b.g,k.g), max(b.b*(1.-k.r),k.b), 1.);
}
float block(vec2 p){
  vec2 q = (p - PIVOT - vec2(shift,-drop))/lean + PIVOT;
  return max(texture2D(body, uvOf(q)).r, texture2D(head, uvOf(q - vec2(nod.x,-nod.y))).r);
}
vec3 ltr(vec2 p){ vec2 w = (p-wbox.xy)/wbox.zw, e = 1.-smoothstep(.93,1.,abs(w)); return texture2D(letters, w*vec2(.5,-.5)+.5).rgb*e.x*e.y; }
vec3 whiten(vec3 c, float k){ return mix(c, vec3(1.,.965,.90), k); }

void main(){
  vec2 p = (gl_FragCoord.xy - ctr)/unit; p.y -= lift;   // lift: short screens raise the scene above the words
  vec4 f = fig(p); float him = max(f.r, f.b*.85);
  float strands = noise(vec2(p.x*150.+noise(p*9.)*7., p.y*16.)) * noise(p*vec2(26.,9.));
  float wrap = pow(clamp(1.-f.g,0.,1.),1.6);
  vec3 col = vec3(0.), lit = vec3(0.);

  if (sky < .999) {                // the door: one sun, right behind his head
    vec2 lp = vec2(0.,.26)+lamp;
    float r = .37*sun, d = length((p-lp)*vec2(1.,.97)) - r;
    float haze = 1.35*exp(-max(d,0.)*5.) + .42*exp(-max(d,0.)*1.15); haze *= smoothstep(0.,.25,sun);
    float core = smoothstep(.012,-.05,d);
    float smoke = .74 + .55*noise(p*vec2(3.,2.2)+vec2(t*.05,-t*.09))*noise(p*6.-t*.04);
    vec2 stp = (lp-p)/20., q = p + stp*hash(gl_FragCoord.xy+t); float open = 0., beam = 0.;
    for(int i=0;i<20;i++){ float b = 1.-block(q); open += b; if (word > .002) beam += ltr(q).r*(.25+.75*b)*(1.-float(i)*.034); q += stp; }
    float shaft = pow(open/20., 1.8);
    float L = light*(1.+flood*1.8);
    vec3 c = vec3(.010,.011,.017) + glow*haze*shaft*smoke*L;
    c += whiten(glow,.22+.6*smoothstep(-.01,-.30,d))*core*L*1.75;
    if (word > .002) {             // the letters burn, and their light reaches out through the haze
      vec3 w = ltr(p); beam *= .05*smoothstep(-.04,.42,(p.y-lp.y)/(abs(p.x-lp.x)+.16));
      c = mix(c, c*.35, w.g*word);
      c += (glow*beam*3.3*smoke + whiten(glow,.62)*w.r*2.1 + glow*w.g*.42)*word;
    }
    float near = exp(-max(d,0.)*3.1)+.10;
    vec3 l = whiten(glow,.12)*wrap*near*L*1.3 + whiten(glow,.45)*f.b*near*L*1.25 + glow*strands*exp(-max(d+.12,0.)*2.2)*L*.13
      + (whiten(glow,.3)*(wrap*.55 + f.b*.8) + glow*strands*.05)*word*smoothstep(-.35,.45,p.y);
    c = mix(c, vec3(.007,.007,.011)+l, him*(1.-front*core));
    c += whiten(glow,.8)*flood*flood*2.2;
    col = c;
  }
  if (sky > .001) {                // the night: every guarded app is a sun on the horizon
    float hor = -.30 + .016*noise(vec2(p.x*5.,3.)) + .006*noise(vec2(p.x*24.,1.));
    float up = p.y - hor;
    vec3 c = mix(vec3(.030,.046,.092), vec3(.006,.009,.024), smoothstep(-.1,1.15,up));
    vec3 g = vec3(.003,.004,.008);
    for(int i=0;i<5;i++){
      vec4 s = suns[i]; if (s.z < .001) continue;
      vec2 at = vec2(s.x, -.30 + s.w); float d = length(p-at)-s.y;
      float halo = .85*exp(-max(d,0.)*(9.-s.y*14.)) + (.10+s.y*1.1)*exp(-max(d,0.)*2.0);
      c += tint[i]*halo*s.z + whiten(tint[i],.25+.5*smoothstep(0.,-s.y,d))*smoothstep(.008,-.02,d)*s.z*1.5;
      g += tint[i]*exp(-abs(p.x-s.x)*(8.-s.y*10.))*exp(up*7.)*s.z*(.10+s.y);
      lit += tint[i]*s.z*(.12+s.y*1.5)*exp(-length(p-at)*1.5);
    }
    c = mix(g, c, smoothstep(-.003,.004,up));
    c = mix(c, vec3(.005,.006,.011) + lit*(wrap*1.3 + f.b*1.5) + vec3(.16,.21,.36)*f.b*.22 + lit*strands*.10, him);
    col = mix(col, c, sky);
  }
  col = 1.-exp(-col*1.6);
  col += (hash(gl_FragCoord.xy+fract(t)*61.)-.5)*.016;     // a little grain stops the dark from banding
  gl_FragColor = vec4(col,1.);
}`;
const SCALARS = ["light", "sun", "shift", "drop", "lean", "tilt", "flood", "sky", "front", "lift", "word"];

export function makeStage(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, preserveDrawingBuffer: true });
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const loc = {}, u = n => loc[n] ??= gl.getUniformLocation(pr, n), texs = {};
  // Each picture goes to the graphics chip once and stays there: changing who stands on the stage is then free.
  const tex = (unit, name, key, cv) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.uniform1i(u(name), unit);
    if (texs[key]) return gl.bindTexture(gl.TEXTURE_2D, texs[key]);
    gl.bindTexture(gl.TEXTURE_2D, texs[key] = gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  const suns = new Float32Array(20), tint = new Float32Array(15);
  return {
    setFigure(id, body, head) { tex(0, "body", id + "-body", body); tex(1, "head", id + "-head", head); },
    setWord(id, img) { tex(2, "letters", "word-" + id, img); },
    draw(s) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(u("res"), canvas.width, canvas.height); gl.uniform2f(u("ctr"), s.cx, s.cy); gl.uniform1f(u("unit"), s.unit); gl.uniform1f(u("t"), s.t);
      gl.uniform3fv(u("glow"), s.glow); gl.uniform2f(u("nod"), s.nx, s.ny); gl.uniform4fv(u("wbox"), s.wbox); gl.uniform2f(u("lamp"), s.lampx, s.lampy); for (const k of SCALARS) gl.uniform1f(u(k), s[k]);
      suns.fill(0); s.suns.slice(0, 5).forEach((q, i) => { suns.set([q.x, q.r, q.on, q.y], i * 4); tint.set(q.c, i * 3); });
      gl.uniform4fv(u("suns[0]"), suns); gl.uniform3fv(u("tint[0]"), tint); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

