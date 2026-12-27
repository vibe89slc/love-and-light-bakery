/* ===== Desktop donut: depth, lean, swell =====
   script.js still owns position (--donut-x) and roll (--donut-rot). This layer
   reads the x it sets each frame, derives velocity, and drives:
     --donut-ty    lean into the roll (spring, so it wobbles when it parks)
     --donut-tx    pointer tilt + idle float
     --donut-scale swell toward the viewer while moving
     --donut-lift  slow idle bob
   A smaller model spins above the heading on phones. */
(function () {
  var donut = document.getElementById("rolling-donut");
  if (!donut) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var canvas = document.createElement("canvas");
  canvas.className = "donut-model";
  canvas.setAttribute("aria-hidden", "true");
  var tilt = donut.querySelector(".donut__tilt");
  var mobile = document.querySelector(".hero-mobile-art");
  var draw = null;
  var mobileOnScreen = true;
  var host = null;
  var lastPaint = -Infinity;
  try {
    draw = createGlazedDonut(canvas);
  } catch (error) {
    console.warn("Using the illustrated donut", error);
  }
  canvas.addEventListener("webglcontextlost", function () {
    if (host) host.classList.remove("has-model");
    draw = null;
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      mobileOnScreen = entries[0].isIntersecting;
    }).observe(mobile);
  }

  function paint(now, isDesktop, tx, ty, rotation) {
    if (!draw) return;
    var target = isDesktop ? tilt : mobile;
    if (host !== target) {
      if (host) host.classList.remove("has-model");
      host = target;
      canvas.width = canvas.height = isDesktop ? 960 : 440;
      host.appendChild(canvas);
      host.classList.add("has-model");
    } else if (now - lastPaint < 1000 / 40) return;
    lastPaint = now;
    draw(tx, ty, rotation);
  }

  var DESKTOP_MIN_PX = 900;
  var LEAN_PER_PX = 0.95;      // deg of rotateY per px/frame of travel
  var LEAN_MAX = 23;           // deg
  var IDLE_DEG_PER_S = 2.4;
  var SWELL_MAX = 0.095;       // Keep the moving model clear of the shelf
  var SWELL_SPEED_PX = 26;     // px/frame that counts as "full speed"
  var POINTER_TILT = 11;       // deg at viewport edges
  var SPRING_K = 0.085;
  var SPRING_DAMP = 0.8;

  var lastX = null;
  var vel = 0;
  var lean = 0;
  var leanVel = 0;
  var scale = 1;
  var tiltX = 0;
  var tiltY = 0;
  var targetTiltX = 0;
  var targetTiltY = 0;
  var active = false;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function readX() {
    var raw = donut.style.getPropertyValue("--donut-x");
    var n = parseFloat(raw);
    return isNaN(n) ? null : n;
  }

  function desktop() {
    return window.innerWidth >= DESKTOP_MIN_PX;
  }

  function clamp(n, a, b) {
    return Math.min(b, Math.max(a, n));
  }

  function reset() {
    donut.style.setProperty("--donut-ty", "0deg");
    donut.style.setProperty("--donut-tx", "0deg");
    donut.style.setProperty("--donut-scale", "1");
    donut.style.setProperty("--donut-lift", "0px");
    donut.style.setProperty("--donut-idle", "0deg");
    lean = 0; leanVel = 0; scale = 1; tiltX = 0; tiltY = 0; vel = 0; lastX = null;
  }

  if (fine) {
    window.addEventListener("mousemove", function (e) {
      if (!active) return;
      var nx = (e.clientX / window.innerWidth) * 2 - 1;
      var ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetTiltY = nx * POINTER_TILT;
      targetTiltX = -ny * POINTER_TILT;
    }, { passive: true });
    window.addEventListener("mouseleave", function () {
      targetTiltX = 0;
      targetTiltY = 0;
    });
  }

  function frame(now) {
    var isDesktop = desktop();
    if (isDesktop !== active) {
      active = isDesktop;
      if (!active) reset();
    }
    if (!isDesktop && mobileOnScreen) {
      paint(now, false, -23 + 5*Math.sin(now/1300), 9*Math.cos(now/1500), now*0.003 + window.scrollY*0.34);
    }
    if (active) {
      var x = readX();
      if (x !== null) {
        if (lastX !== null) {
          var v = x - lastX;
          vel += (v - vel) * 0.35;
        }
        lastX = x;
      }

      // Lean into travel with a spring, so it rocks back upright when it parks.
      var leanTarget = clamp(vel * LEAN_PER_PX, -LEAN_MAX, LEAN_MAX);
      leanVel = (leanVel + (leanTarget - lean) * SPRING_K) * SPRING_DAMP;
      lean += leanVel;

      // Swell toward the viewer while moving.
      var speed = clamp(Math.abs(vel) / SWELL_SPEED_PX, 0, 1);
      var scaleTarget = 1 + Math.sin(speed * Math.PI * 0.5) * SWELL_MAX;
      scale += (scaleTarget - scale) * 0.1;

      // Pointer tilt and idle float.
      tiltX += (targetTiltX - tiltX) * 0.06;
      tiltY += (targetTiltY - tiltY) * 0.06;
      var t = now * 0.001;
      var idleX = Math.sin(t * 0.9) * 3;
      var idleY = Math.cos(t * 0.7) * 2.4;
      var lift = Math.sin(t * 0.8) * 7;

      donut.style.setProperty("--donut-ty", (lean + tiltY + idleY).toFixed(2) + "deg");
      donut.style.setProperty("--donut-tx", (tiltX + idleX).toFixed(2) + "deg");
      donut.style.setProperty("--donut-scale", scale.toFixed(4));
      donut.style.setProperty("--donut-lift", lift.toFixed(2) + "px");
      var roll = parseFloat(donut.style.getPropertyValue("--donut-rot")) || 0;
      var idle = t * IDLE_DEG_PER_S;
      // Derive the pitch from the shrinking model, avoiding a sudden tilt
      // when the stacking order changes on the way to the picker.
      var mag = parseFloat(donut.style.getPropertyValue("--donut-mag")) || 1;
      var pitch = -14 - 12 * clamp((mag - .35) / .35, 0, 1);
      if (!donut.classList.contains("is-handed-off")) {
        paint(now, true, pitch + tiltX + idleX*2,
          -lean + tiltY + idleY*2, roll + idle);
      }
      // Slow idle turn so the parked donut never reads as a still image.
      donut.style.setProperty("--donut-idle", ((t * IDLE_DEG_PER_S) % 360).toFixed(2) + "deg");
    }
    window.requestAnimationFrame(frame);
  }

  window.requestAnimationFrame(frame);
/* A small, self-contained WebGL model. The original layered illustration stays
   in the page for reduced motion, unavailable WebGL, or a lost context. */
function createGlazedDonut(canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  function shader(type, source) {
    const stage = gl.createShader(type);
    gl.shaderSource(stage, source);
    gl.compileShader(stage);
    if (!gl.getShaderParameter(stage, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(stage));
    gl.attachShader(program, stage);
    gl.deleteShader(stage);
  }

  shader(gl.VERTEX_SHADER, `
    attribute vec3 position, normal, color;
    attribute float shine;
    uniform vec3 angles;
    varying vec3 n, base;
    varying float gloss;
    void main() {
      vec3 c = cos(angles), s = sin(angles);
      mat3 rotate = mat3(c.y,0.,-s.y, 0.,1.,0., s.y,0.,c.y)
                  * mat3(1.,0.,0., 0.,c.x,s.x, 0.,-s.x,c.x)
                  * mat3(c.z,s.z,0., -s.z,c.z,0., 0.,0.,1.);
      vec3 p = rotate * position;
      gl_Position = vec4(p.xy * 0.91, -0.7*p.z, 1.0 - 0.12*p.z);
      n = rotate * normal;
      base = color;
      gloss = shine;
    }`);
  shader(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying vec3 n, base;
    varying float gloss;
    void main() {
      vec3 N = normalize(n);
      vec3 L = normalize(vec3(-0.55,0.82,0.9));
      float lit = dot(N,L);
      float soft = smoothstep(-0.75,1.0,lit);
      vec3 outColor = base * mix(vec3(.71,.56,.61),vec3(1.06,1.06,1.04),soft);
      float edge = pow(1.0-max(N.z,0.0), 3.0);
      outColor += vec3(.13,.09,.13)*edge;
      vec3 H = normalize(L+vec3(0.,0.,1.));
      float spec = max(dot(N,H),0.);
      float glow = pow(spec,12.)*.26 + pow(spec,68.)*.52 + pow(spec,160.)*.15;
      float bounce = max(dot(N,normalize(vec3(.78,-.4,.54))),0.);
      outColor += vec3(.12,.10,.15)*pow(bounce,4.);
      gl_FragColor = vec4(mix(outColor,vec3(1.,.985,.98),gloss*glow),1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);

  const verts = [], triangles = [];
  const { cos, sin, PI, hypot } = Math;
  const tau = 2 * PI;
  const add = (a,b) => a.map((x,i) => x+b[i]);
  const mul = (a,k) => a.map(x => x*k);
  const sub = (a,b) => a.map((x,i) => x-b[i]);
  const unit = v => mul(v,1/(hypot(...v)||1));
  const cross = ([x,y,z],[a,b,c]) => [y*c-z*b,z*a-x*c,x*b-y*a];

  // Each parametric patch shares vertices between adjacent triangles.
  function patch(cols, rows, sample) {
    const first = verts.length / 10;
    for (let j=0; j<=rows; j++) {
      for (let i=0; i<=cols; i++) {
        const [p,n,color,gloss] = sample(i/cols,j/rows);
        verts.push(...p,...n,...color,gloss);
        if (i && j) {
          const k = first + j*(cols+1)+i;
          triangles.push(k-cols-2,k-cols-1,k, k-cols-2,k,k-1);
        }
      }
    }
  }

  // Keep the slightly irregular dough and the original pastel colors.
  function surface(u,v,thickness=0) {
    const tube = .345 + .005*sin(5*u+1) + .004*cos(7*u-2*v);
    const r = .63 + .005*sin(3*u) + (tube + thickness)*cos(v);
    return [r*cos(u), r*sin(u), (tube*.86 + thickness)*sin(v)+.009*cos(4*u)];
  }
  function normal(u,v) {
    return unit(cross(sub(surface(u+.001,v),surface(u-.001,v)),
                      sub(surface(u,v+.001),surface(u,v-.001))));
  }
  patch(144,48,(a,b) => {
    const u=tau*a, v=tau*b;
    const shade = 1 - .18*Math.max(-cos(v),0) + .055*cos(6*v);
    return [surface(u,v),normal(u,v),mul([.98,.685,.39],shade),.22];
  });

  // The rounded lip rolls back into the dough at both edges of the glaze.
  function icing(u,t) {
    const outer = .68 + .12*sin(6*u) + .08*sin(11*u+1) - .38*Math.pow(.5+.5*sin(8*u+1),3);
    const inner = PI - .72 + .095*cos(6*u-.3) + .045*sin(11*u);
    const rim = Math.min(t,1-t);
    const thickness = .046 * Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,1-rim*20),2)));
    return surface(u,outer+(inner-outer)*t,thickness-.002);
  }
  const rows = [0,.002,.006,.012,.021,.033,.05];
  for(let i=1;i<32;i++) rows.push(.05+.9*i/32);
  rows.push(.95,.967,.979,.988,.994,.998,1);
  patch(224,rows.length-1,(a,b) => {
    const u=tau*a, t=rows[Math.round(b*(rows.length-1))];
    const n=unit(cross(sub(icing(u+.001,t),icing(u-.001,t)),
                       sub(icing(u,t+.0001),icing(u,t-.0001))));
    const shade = 1-.08*Math.pow(t,3)-.09*Math.pow(1-t,6);
    return [icing(u,t),n,mul([1,.677,.827],shade),.93];
  });

  // Rounded candy rods follow the surface tangents instead of lying on a plane.
  const colors = [[1,.94,.48],[.56,.87,1],[.61,.97,.78],[.78,.69,1],[1,.71,.48],[1,.51,.66],[1,.96,.84]];
  for (let i=0;i<40;i++) {
    const u = tau*(i+.12*sin(31*i))/40;
    const v = PI/2 + .48*sin(i*2.39+.8);
    const n = normal(u,v);
    const x = unit(cross([0,0,1],n));
    const y = cross(n,x);
    const angle = i*4.39 + sin(i);
    const axis = add(mul(x,cos(angle)),mul(y,sin(angle)));
    const side = cross(n,axis);
    const pearl = i%4 === 2;
    const r = pearl ? .031 : .024;
    const center = add(surface(u,v,.044),mul(n,r*.56));
    patch(12,9,(a,b) => {
      const lat = PI*(b-.5), lon=tau*a;
      const around=add(mul(side,cos(lon)),mul(n,sin(lon)));
      const dir = add(mul(around,cos(lat)),mul(axis,sin(lat)));
      const offset = pearl ? 0 : (b<.5 ? -.041 : .041);
      return [add(center,add(mul(dir,r),mul(axis,offset))),dir,colors[i%colors.length],.8];
    });
  }

  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
  for (const [name,size,offset] of [["position",3,0],["normal",3,12],["color",3,24],["shine",1,36]]) {
    const loc=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,size,gl.FLOAT,false,40,offset);
  }
  const length=triangles.length;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  const angles=gl.getUniformLocation(program,"angles");
  const radians = PI/180;
  return function draw(x,y,z) {
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(angles,x*radians,y*radians,-z*radians);
    gl.drawElements(gl.TRIANGLES,length,gl.UNSIGNED_SHORT,0);
  };
}
})();
