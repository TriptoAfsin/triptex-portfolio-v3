/**
 * The hero scene on tablets and desktops. Rain stops in mid-air as a cursor, clicks, and a ring spreads on
 * the water below. Then it falls and comes back as braces, an agent's face and a terminal prompt. Each one acts on its click,
 * and a real click sets it off too.
 *
 * Every line's position is worked out on the graphics chip from the clock alone, so a frame costs the page
 * a few numbers and four draw calls. Returns null where there is no real graphics chip; the caller shows
 * the token rain instead.
 */
const RINGS = 10, TURN = 7, SHAPES = 4, TIP = "-.75,-.83", DEPTH = 0.34, CLICK = 2.9, FALL = 5.95;

const HEAD = `precision highp float;
uniform vec2 V,C;uniform float t,k,R,hz;uniform vec3 M;
varying float al,mint;
vec4 at(vec2 p){return vec4(p.x/V.x*2.-1.,1.-p.y/V.y*2.,0.,1.);}
vec3 plane(vec2 w){float s=1./(1.+w.y*1.25);return vec3(C.x+w.x*R*4.*s,hz+(V.y-hz)*1.22*(s*1.6-.6),s);}`;

const WATER = `${HEAD}
attribute vec2 a;uniform vec4 r[${RINGS}];uniform float rc[${RINGS}];
void main(){
  float h=sin(a.x*3.+a.y*4.+t*.6)*.05+sin(a.x*7.-a.y*3.-t*.45)*.025,w=0.,g=0.;
  for(int i=0;i<${RINGS};i++){
    float q=length((a-r[i].xy)*vec2(1.,.8))-r[i].z*.4;
    float e=exp(-q*q/.0032)*exp(-r[i].z*.75)*r[i].w,e2=exp(-(q+.13)*(q+.13)/.0022)*exp(-r[i].z*.9)*r[i].w*.5;
    h+=e-e2*.6;e+=e2;if(rc[i]>.5)g+=e;else w+=e;
  }
  vec3 p=plane(a);p.y-=h*13.*p.z*k;float l=min(1.,w+g);
  al=(.15+l*.75)*(1.-smoothstep(.9,1.7,a.y))*(1.-smoothstep(.5,1.,abs(a.x)))*smoothstep(0.,70.*k,p.x)*(1.-smoothstep(V.y-50.*k,V.y,p.y));
  mint=g/(w+g+.001)*step(.02,l)+step(l,.02)*.6;
  gl_Position=at(p.xy);gl_PointSize=(1.3+l*1.5)*(.6+p.z*.7)*k+1.;
}`;

const SHAPE = `${HEAD}
attribute vec3 a;attribute vec2 b;uniform float flip,ang,tip,set,hit,did;
void main(){
  float q=mod(t,${TURN}.),low=a.y*.5+.5;
  float d=clamp((q-.05-(1.-low)*.95-b.x*.45)/.75,0.,1.),e=1.-pow(1.-d,3.6);
  float press=smoothstep(0.,.09,hit)*(1.-smoothstep(.12,.62,hit));
  vec3 p=a;  // hit is seconds since the last click, did goes from 0 to 1 once the shape has acted
  float blink=1.;
  if(set<.5){
    vec2 point=vec2(${TIP});
    if(a.x<-.84||a.y<-.92){p.xy=point+(a.xy-point)*(.75+.5*smoothstep(0.,.4,hit));blink=smoothstep(0.,.05,hit)*(1.-smoothstep(.15,.5,hit))*2.;}
    else p.xy=point+(a.xy-point)*(1.-press*.17);
  }else if(set<1.5){
    // three dots are typed between the braces, one after the other
    if(abs(a.x)<.33&&abs(a.y)<.14){float in1=clamp(did*3.-floor((a.x+.33)/.22),0.,1.);blink=in1*1.25;p.z*=.25;p.y-=sin(in1*3.14)*.16;}
    else p.x*=1.-press*.16;
  }
  else if(set<2.5){
    // the face hops on the click and smiles with its eyes; until then it blinks now and then
    p.y-=press*.13;
    if(abs(a.x)<.46&&a.y>-.12&&a.y<.36){
      float side=a.x<0.?-.28:.28,x=a.x-side,y=a.y-.12,shut=1.-.88*exp(-pow((q-2.1)/.07,2.))*(1.-did);
      p.x=side+x*mix(1.,1.5,did);p.y+=y*(mix(shut,.46,did)-1.)+did*(x*x*13.-.07);
      p.z=a.z*.25+.15;blink=1.3;
    }else if(a.y<-.6)blink=1.+press*1.2;
  }else{
    // the prompt nudges forward on the click; its cursor blinks, and stays lit for a moment after it
    if(a.x<0.)p.x+=press*.16;else{blink=mix(1.,.12,smoothstep(.58,.66,abs(fract(q*.95)-.5)*2.)*step(1.5,q)*step(q,5.35)*step(.8,hit));p.x+=press*.07;}
  }
  p.y+=sin(t*.9)*.012;
  float c=cos(ang),s=sin(ang),X=p.x*c+p.z*s,Z=p.z*c-p.x*s,Y=p.y*cos(tip)-Z*sin(tip);Z=Z*cos(tip)+p.y*sin(tip);
  vec2 o=C+vec2(X,Y)*R/(1.-Z*.16);
  o.y=mix(-20.-b.y*120.*k,o.y,e);
  float f=max(0.,q-5.35-(1.-low)*.4-b.y*.22);o.y+=f*f*1500.*k;
  float line=hz+(V.y-hz)*.40;
  float on=smoothstep(0.,.35,d)*step(0.,q)*(1.-smoothstep(line-26.*k,line,o.y));
  vec2 m=o-M.xy;o+=m*exp(-dot(m,m)/(1700.*k*k))*M.z*(set==2.?.16:.55); // gentler on the face, or its eyes bend
  float sweep=exp(-pow((a.x*.6+a.y*.5+1.4-mod(q-1.3,9.)*1.1)/.22,2.));
  al=on*blink*(.5*(.35+.65*smoothstep(-.32,.36,Z-a.y*.12))+sweep*.34+press*.16);
  // the reflection: the same lines turned over, squashed and rippling
  if(flip>.5){
    float raw=line-o.y-(line-C.y-R*.98),y=max(0.,raw);
    o.y=line+3.*k+y*.42;o.x+=sin(o.y/k*.16+t*1.7)*2.6*k*(.3+y/(120.*k));
    al*=smoothstep(-26.*k,6.*k,raw)*.34*(1.-smoothstep(0.,R*1.7,y));
  }
  mint=mod(set,2.);gl_Position=at(o);
}`;

const DROP = `${HEAD}
attribute vec4 a;attribute vec2 b;
void main(){
  vec3 p=plane(a.xy);float q=mod(t+a.w,a.z)/1.15,y=mix(-60.*k,p.y,q*q)-b.x*(26.+60.*q)*k;
  al=step(q,1.)*(1.-b.x)*.55*smoothstep(0.,60.*k,y);mint=b.y;gl_Position=at(vec2(p.x,y));
}`;

const paint = (dot: boolean) => `precision mediump float;
uniform vec3 ink,viz;varying float al,mint;
void main(){float a=al${dot ? "*(1.-smoothstep(.30,.5,length(gl_PointCoord-.5)))" : ""};if(a<.004)discard;a=min(a,1.);gl_FragColor=vec4(mix(ink,viz,mint)*a,a);}`;

const between = (a: number, b: number) => a + Math.random() * (b - a);

/** The drawings on a 100 x 100 board; each returns whether a point is inside. */
function drawings(pad: CanvasRenderingContext2D) {
  return Array.from({ length: SHAPES }, (_, set) => {
    pad.setTransform(1, 0, 0, 1, 0, 0); pad.clearRect(0, 0, 300, 300); pad.scale(3, 3);
    pad.lineJoin = pad.lineCap = "round"; pad.fillStyle = pad.strokeStyle = "#fff"; pad.beginPath();
    if (set === 0) {
      pad.lineWidth = 9; pad.moveTo(17, 13); pad.lineTo(88, 40); pad.lineTo(54, 53); pad.lineTo(41, 87); pad.closePath(); pad.fill();
    } else if (set === 2) {
      pad.lineWidth = 9; pad.roundRect(15, 31, 70, 54, 17); pad.moveTo(50, 31); pad.lineTo(50, 20); pad.moveTo(4.5, 51); pad.lineTo(4.5, 65); pad.moveTo(95.5, 51); pad.lineTo(95.5, 65); pad.stroke();
      pad.beginPath(); pad.arc(50, 13, 7.5, 0, 7); pad.fill();
      pad.beginPath(); pad.lineWidth = 11; for (const x of [36, 64]) { pad.moveTo(x, 51); pad.lineTo(x, 61); }
    } else if (set === 3) {
      pad.lineWidth = 11; pad.moveTo(12, 22); pad.lineTo(42, 50); pad.lineTo(12, 78); pad.moveTo(56, 79); pad.lineTo(89, 79);
    } else {
      for (const x of [39, 50, 61]) { pad.moveTo(x + 3.6, 50); pad.arc(x, 50, 3.6, 0, 7); }
      pad.fill(); pad.beginPath(); pad.lineWidth = 9.5;
      for (const x of [(v: number) => v, (v: number) => 100 - v]) {
        pad.moveTo(x(38), 11); pad.bezierCurveTo(x(22), 11, x(25), 22, x(25), 34); pad.bezierCurveTo(x(25), 45, x(21), 50, x(9), 50);
        pad.bezierCurveTo(x(21), 50, x(25), 55, x(25), 66); pad.bezierCurveTo(x(25), 78, x(22), 89, x(38), 89);
      }
    }
    pad.stroke();
    const d = pad.getImageData(0, 0, 300, 300).data;
    return (x: number, y: number) => x < 100 && y < 100 && d[(Math.floor(y * 3) * 300 + Math.floor(x * 3)) * 4 + 3] > 120;
  });
}

export function tide(box: HTMLElement, onLost: () => void): (() => void) | null {
  const cv = document.createElement("canvas");
  const gl = cv.getContext("webgl", { antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  const pad = Object.assign(document.createElement("canvas"), { width: 300, height: 300 }).getContext("2d", { willReadFrequently: true });
  if (!gl || !pad) return null;

  const program = (vertex: string, fragment: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const u: Record<string, WebGLUniformLocation | null> = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) ?? 0; i--;) { const n = gl.getActiveUniform(p, i)!.name; u[n.replace("[0]", "")] = gl.getUniformLocation(p, n); }
    return { p, u, ok: Boolean(gl.getProgramParameter(p, gl.LINK_STATUS)) };
  };
  type Program = ReturnType<typeof program>;
  const water = program(WATER, paint(true)), shape = program(SHAPE, paint(false)), drop = program(DROP, paint(false));
  if (!water.ok || !shape.ok || !drop.ok) return null;
  box.append(cv);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const inside = drawings(pad);
  const drops = Array.from({ length: 16 }, (_, i) => ({ x: between(-.42, .5), z: between(.02, 1), every: between(8, 13), at: between(0, 13), mint: i % 2, seen: 0 }));
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let W = 0, H = 0, k = 1, R = 100, cap = 2, waterN = 0;
  const spans: [first: number, count: number][] = [];
  const buffers = [gl.createBuffer(), gl.createBuffer(), gl.createBuffer()];
  const fill = (i: number, data: number[]) => { gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); };
  const bind = (g: Program, i: number, layout: [string, number][]) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
    const stride = layout.reduce((n, [, s]) => n + s, 0) * 4; let offset = 0;
    for (const [name, size] of layout) { const l = gl.getAttribLocation(g.p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, offset); offset += size * 4; }
  };

  function build() {
    const grid: number[] = [], cols = Math.round(Math.min(78, W / k / 7.2));
    for (let j = 32; j >= 0; j--) for (let i = 0; i <= cols; i++) grid.push(i / cols * 2 - 1 + (j % 2) / cols, (j / 32) ** 1.25 * 1.7);
    fill(0, grid); waterN = grid.length / 2;

    const lines: number[] = [], step = 3.6 / (R / k) * 50, u = (v: number) => v / 50 - 1;
    for (let set = 0; set < SHAPES; set++) {
      const first = lines.length / 5;
      for (const z of [-DEPTH / 2, 0, DEPTH / 2]) for (let x = step / 2; x < 100; x += step) {
        let from = -1, length = 0;
        for (let y = 0; y <= 100; y += .5) {
          const on = inside[set](x, y);
          if (on && from < 0) { from = y; length = between(7, 26); }
          if (from < 0 || (on && y - from <= length)) continue;
          if (y - from > 1) { const own = [Math.random(), Math.random()]; lines.push(u(x), u(from), z, ...own, u(x), u(y - .9), z, ...own); }
          from = -1;
        }
      }
      // the burst at the cursor's tip, only seen while it clicks
      if (set === 0) for (const z of [-.02, 0, .02]) for (const turn of [140, 182, 225, 268, 310]) {
        const x = Math.cos(turn * Math.PI / 180), y = -Math.sin(-turn * Math.PI / 180), side = z * .5;
        for (const reach of [.2, .4]) lines.push(-.75 + x * reach - y * side, -.83 + y * reach + x * side, z, 0, 0);
      }
      spans[set] = [first, lines.length / 5 - first];
    }
    fill(1, lines);
    fill(2, drops.flatMap(d => [0, 1].flatMap(end => [d.x, d.z, d.every, d.at, end, d.mint])));
  }

  let ink = [1, 1, 1], viz = [1, 1, 1];
  const colours = () => {
    const css = getComputedStyle(cv);
    [ink, viz] = ["--ink", "--viz"].map(v => {
      pad.setTransform(1, 0, 0, 1, 0, 0); pad.clearRect(0, 0, 1, 1); pad.fillStyle = css.getPropertyValue(v); pad.fillRect(0, 0, 1, 1);
      return Array.from(pad.getImageData(0, 0, 1, 1).data.slice(0, 3), c => c / 255);
    });
  };
  const size = () => {
    // the page is zoomed on very wide screens, so compare the drawn width with the CSS width
    const r = box.getBoundingClientRect(), density = Math.min(cap, devicePixelRatio || 1), w = Math.round(r.width * density), h = Math.round(r.height * density);
    if (!w || (w === W && h === H)) return;
    W = cv.width = w; H = cv.height = h; k = density * r.width / box.offsetWidth; R = Math.min(W * .255, H * .235, 128 * k);
    gl.viewport(0, 0, W, H); build();
  };

  const rings: { x: number; z: number; at: number; power: number; mint: number }[] = [];
  const ring = (x: number, z: number, power: number, mint: number) => { rings.push({ x, z, at: clock, power, mint }); if (rings.length > RINGS) rings.shift(); };
  const mouse = { x: -1e4, y: -1e4, on: 0, over: false, tiltX: 0, tiltY: 0, ringAt: 0, ringX: 0, ringY: 0 };
  let clock = 0, clicked = -1, fell = -1, shown = 0, hitAt = -99, act = 0, did = 0, ang = .3, tip = 0, frozen = false;
  const ringData = new Float32Array(RINGS * 4), ringMint = new Float32Array(RINGS);

  /** The showing shape does its thing. The visitor's clicks take turns: clear the dots, end the smile. */
  const press = (set: number, again: boolean) => { act = again ? 1 - act : 1; hitAt = clock; ring(-.02, .42, 1, set % 2); };

  function draw(dt: number) {
    clock += dt;
    const turn = Math.floor(clock / TURN), q = clock % TURN, set = turn % SHAPES, ease = Math.min(1, dt * 5);
    if (shown !== turn) { shown = turn; act = did = 0; hitAt = -99; }
    if (q > CLICK && clicked !== turn) { clicked = turn; press(set, false); }
    did = act > did ? Math.min(act, did + dt * (set === 1 ? 1.7 : 6)) : Math.max(act, did - dt * 4);
    if (q > FALL && fell !== turn) { fell = turn; ring(-.08, .4, .8, set % 2); ring(.1, .55, .6, set % 2); }
    for (const d of drops) { const n = Math.floor((clock + d.at - 1.15) / d.every); if (dt && n > d.seen) ring(d.x, d.z, .32, d.mint); d.seen = n; }
    mouse.on += (Number(mouse.over) - mouse.on) * Math.min(1, dt * 9);
    ang += ((mouse.over ? mouse.tiltX * .55 : Math.sin(clock * .5) * .42) - ang) * ease;
    tip += ((mouse.over ? mouse.tiltY * -.25 : .06) - tip) * ease;
    for (let i = 0; i < RINGS; i++) { const r = rings[i]; ringData.set(r ? [r.x, r.z, clock - r.at, r.power] : [0, 0, 99, 0], i * 4); ringMint[i] = r?.mint ?? 0; }

    const start = ({ p, u }: Program) => {
      gl!.useProgram(p); gl!.uniform2f(u.V, W, H); gl!.uniform2f(u.C, W * .47, H * .335); gl!.uniform1f(u.t, clock); gl!.uniform1f(u.k, k); gl!.uniform1f(u.R, R);
      gl!.uniform1f(u.hz, H * .6); gl!.uniform3f(u.M, mouse.x, mouse.y, mouse.on); gl!.uniform3fv(u.ink, ink); gl!.uniform3fv(u.viz, viz);
    };
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    start(water); gl!.uniform4fv(water.u.r, ringData); gl!.uniform1fv(water.u.rc, ringMint); bind(water, 0, [["a", 2]]); gl!.drawArrays(gl!.POINTS, 0, waterN);
    if (!still.matches && !frozen) { start(drop); bind(drop, 2, [["a", 4], ["b", 2]]); gl!.drawArrays(gl!.LINES, 0, drops.length * 2); }
    start(shape); gl!.uniform1f(shape.u.ang, ang); gl!.uniform1f(shape.u.tip, tip); gl!.uniform1f(shape.u.set, set); gl!.uniform1f(shape.u.hit, clock - hitAt); gl!.uniform1f(shape.u.did, did); bind(shape, 1, [["a", 3], ["b", 2]]);
    for (const flip of [1, 0]) { gl!.uniform1f(shape.u.flip, flip); gl!.drawArrays(gl!.LINES, ...spans[set]); }
  }

  /** One settled picture: the cursor just after its click. */
  const rest = () => { rings.length = 0; clock = CLICK; ring(-.02, .42, 1, 0); clock += .9; clicked = shown = 0; hitAt = CLICK; draw(0); };
  let raf = 0, last = 0, seen = true, slow = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const ms = last ? now - last : 16; last = now; draw(Math.min(.05, ms / 1000));
    // a device that can't keep up gets fewer pixels, then a still picture; the page itself never slows
    slow = ms > 24 && ms < 200 ? slow + 1 : Math.max(0, slow - .25);
    if (slow <= 24) return;
    slow = 0;
    if (cap > 1) { cap = cap > 1.5 ? 1.5 : 1; size(); } else { frozen = true; run(); }
  };
  function run() {
    cancelAnimationFrame(raf); last = 0;
    if (still.matches || frozen) rest(); else if (seen && !document.hidden) raf = requestAnimationFrame(frame);
  }

  const place = (e: MouseEvent) => {
    const r = cv.getBoundingClientRect(), s = W / r.width, x = (e.clientX - r.left) * s, y = (e.clientY - r.top) * s;
    // where that lands on the water, the reverse of plane() above
    const near = ((y - H * .6) / (H * .4 * 1.22) + .6) / 1.6, z = (1 / near - 1) / 1.25;
    return { x, y, over: x > 0 && y > 0 && x < W && y < H, wx: (x - W * .47) / (R * 4 * near), z, wet: z > 0 && z <= 1.3 };
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const p = place(e); mouse.x = p.x; mouse.y = p.y; mouse.over = p.over;
    if (!p.over) return;
    mouse.tiltX = p.x / W * 2 - 1; mouse.tiltY = p.y / H * 2 - 1;
    if (!p.wet || clock - mouse.ringAt < .14 || Math.hypot(p.x - mouse.ringX, p.y - mouse.ringY) < 14 * k) return;
    ring(p.wx, p.z, .4, 0); mouse.ringAt = clock; mouse.ringX = p.x; mouse.ringY = p.y;
  };
  const click = (e: MouseEvent) => {
    const p = place(e), turn = Math.floor(clock / TURN), q = clock % TURN;
    if (!p.over || still.matches || frozen || (e.target as Element).closest("a,button,input,[role=dialog]")) return;
    if (p.wet) ring(p.wx, p.z, 1, turn % 2);
    // only while the shape is whole; a click before its own one takes that one's place
    else if (q > 1.5 && q < FALL - .7) { press(turn % SHAPES, clicked === turn); clicked = turn; }
  };
  const leave = () => { mouse.over = false; };
  const lost = (e: Event) => { e.preventDefault(); onLost(); };
  const redraw = () => { if (still.matches || frozen) rest(); };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
  const ro = new ResizeObserver(() => { size(); redraw(); });
  const mo = new MutationObserver(() => { colours(); redraw(); });
  colours(); size(); run();
  io.observe(box); ro.observe(box); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  addEventListener("pointermove", move, { passive: true });
  addEventListener("click", click);
  document.documentElement.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", run);
  still.addEventListener("change", run);
  cv.addEventListener("webglcontextlost", lost);

  return () => {
    cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); mo.disconnect();
    removeEventListener("pointermove", move); removeEventListener("click", click);
    document.documentElement.removeEventListener("pointerleave", leave);
    document.removeEventListener("visibilitychange", run);
    still.removeEventListener("change", run);
    cv.removeEventListener("webglcontextlost", lost);
    gl.getExtension("WEBGL_lose_context")?.loseContext(); cv.remove();
  };
}
