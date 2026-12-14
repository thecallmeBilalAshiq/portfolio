'use client';

import { useEffect, useRef } from 'react';

// A small 3D cat, ray-marched in one fragment shader (same no-library approach as Universe3D):
// soft-blended shapes, key light with soft shadows, ambient occlusion, velvety fur rim and glossy eyes.
// Rendered at the screen's pixel density (capped at 2x), so it stays sharp on 4K/retina screens.
// Awake cats breathe, blink, flick their tail and turn their head toward the pointer; a sleeping cat curls into a loaf.

const VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes, uLook;
uniform float uTime, uSleep, uOpen, uEar;
uniform vec3 uFur, uStripe, uEye, uRim;

vec3 gHead; float gYaw, gPitch, gRoll;

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float sdE(vec3 p, vec3 r){ float k0 = length(p / r); float k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / k1; }
float sdCone(vec3 p, vec3 a, vec3 b, float r1, float r2){
  vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(r1, r2, h);
}

vec3 toHead(vec3 p){
  vec3 q = p - gHead;
  q.xz = rot(gYaw) * q.xz;
  q.yz = rot(gPitch) * q.yz;
  q.xy = rot(gRoll) * q.xy;
  return q;
}

// ear in its own frame: tilted outward, flattened front-to-back
vec3 earSpace(vec3 q){
  vec3 e = vec3(abs(q.x), q.yz) - vec3(0.25, 0.2, -0.04);
  e.xy = rot(0.38 + (q.x > 0.0 ? uEar : 0.0)) * e.xy;
  e.z *= 1.9;
  return e;
}
float earD(vec3 q){ return sdCone(earSpace(q), vec3(0.0), vec3(0.0, 0.38, 0.0), 0.18, 0.025) / 1.9; }
vec3 eyeSpace(vec3 q){ return vec3(abs(q.x), q.yz) - vec3(0.19, 0.04, 0.33); }
float eyeD(vec3 q){ return sdE(eyeSpace(q), vec3(0.09, max(0.105 * uOpen, 0.014), 0.08)); }
float noseD(vec3 q){ return sdE(q - vec3(0.0, -0.085, 0.43), vec3(0.052, 0.034, 0.036)); }

float headD(vec3 q){
  float d = sdE(q, vec3(0.5, 0.42, 0.43));
  d = smin(d, sdE(vec3(abs(q.x), q.yz) - vec3(0.11, -0.15, 0.32), vec3(0.15, 0.11, 0.12)), 0.06); // cheeks
  return smin(d, earD(q), 0.05);
}

float tail(vec3 p, vec3 a, vec3 b, vec3 c, vec3 e){
  float d = sdCone(p, a, b, 0.095, 0.09);
  d = smin(d, sdCone(p, b, c, 0.09, 0.08), 0.04);
  return smin(d, sdCone(p, c, e, 0.08, 0.065), 0.04);
}

float bodyD(vec3 p){
  float w = sin(uTime * 1.7);
  vec3 s = vec3(abs(p.x), p.yz);
  float d;
  if (uSleep < 0.5) {
    float br = 1.0 + 0.018 * sin(uTime * 2.2);
    d = sdE(p - vec3(0.0, 0.48, -0.08), vec3(0.6, 0.5, 0.56));
    d = smin(d, sdE(p - vec3(0.0, 0.86, 0.05), vec3(0.4, 0.52, 0.36) * br), 0.22);
    d = smin(d, sdCone(s, vec3(0.17, 0.72, 0.2), vec3(0.19, 0.12, 0.36), 0.105, 0.095), 0.08);  // front legs
    d = smin(d, sdE(s - vec3(0.19, 0.07, 0.42), vec3(0.125, 0.08, 0.15)), 0.05);              // front paws
    d = smin(d, sdE(s - vec3(0.42, 0.09, 0.14), vec3(0.15, 0.09, 0.25)), 0.09);               // hind feet
    d = smin(d, tail(p, vec3(-0.2, 0.12, -0.58), vec3(-0.7, 0.1, -0.28), vec3(-0.8, 0.11, 0.14),
                     vec3(-0.6 + 0.07 * w, 0.2 + 0.14 * w, 0.44)), 0.06);
  } else {
    float br = 1.0 + 0.03 * sin(uTime * 1.3);
    d = sdE(p - vec3(0.0, 0.36, -0.05), vec3(0.74, 0.37 * br, 0.56));
    d = smin(d, sdE(s - vec3(0.17, 0.08, 0.5), vec3(0.13, 0.075, 0.11)), 0.06);              // tucked paws
    d = smin(d, tail(p, vec3(0.5, 0.14, -0.4), vec3(0.76, 0.1, 0.06), vec3(0.5, 0.08, 0.5),
                     vec3(0.08 + 0.03 * w, 0.08, 0.64)), 0.06);
  }
  return d;
}

float map(vec3 p){
  vec3 q = toHead(p);
  float d = smin(bodyD(p), headD(q), 0.12);
  return min(d, min(eyeD(q), noseD(q)));
}

vec3 calcNormal(vec3 p){
  const vec2 k = vec2(1.0, -1.0); const float h = 0.0015;
  return normalize(k.xyy * map(p + k.xyy * h) + k.yyx * map(p + k.yyx * h) + k.yxy * map(p + k.yxy * h) + k.xxx * map(p + k.xxx * h));
}

float softShadow(vec3 ro, vec3 rd){
  float res = 1.0, t = 0.03;
  for (int i = 0; i < 24; i++) {
    float h = map(ro + rd * t);
    res = min(res, 7.0 * h / t);
    t += clamp(h, 0.02, 0.2);
    if (res < 0.002 || t > 2.5) break;
  }
  return clamp(res, 0.0, 1.0);
}

float calcAO(vec3 p, vec3 n){
  float occ = 0.0, sca = 1.0;
  for (int i = 0; i < 5; i++) {
    float h = 0.02 + 0.09 * float(i);
    occ += (h - map(p + n * h)) * sca;
    sca *= 0.8;
  }
  return clamp(1.0 - 2.2 * occ, 0.0, 1.0);
}

vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }

vec3 shade(vec3 p, vec3 rd, vec3 L){
  vec3 n = calcNormal(p);
  vec3 q = toHead(p);
  vec3 fur = lin(uFur), cream = lin(vec3(1.0, 0.95, 0.9)), pink = lin(vec3(1.0, 0.62, 0.72));
  vec3 alb; float gloss = 0.0;

  if (eyeD(q) < 0.006) {
    vec3 e = eyeSpace(q);
    float r = length(e.xy / vec2(0.09, 0.105));
    alb = mix(lin(uEye), lin(uEye) * 0.35, smoothstep(0.55, 1.0, r));
    alb = mix(vec3(0.004), alb, smoothstep(0.5, 0.58, r));          // big round pupil
    if (uOpen < 0.3) alb = lin(vec3(0.16, 0.12, 0.2));              // closed: dark lash line
    gloss = 1.0;
  } else if (noseD(q) < 0.006) {
    alb = pink; gloss = 0.4;
  } else {
    alb = fur;
    vec3 qs = vec3(abs(q.x), q.yz);
    // tabby marks: three on the forehead, soft bands on the body
    float fh = min(abs(q.x), abs(abs(q.x) - 0.11));
    float mark = (1.0 - smoothstep(0.018, 0.032, fh)) * smoothstep(0.1, 0.16, q.y) * (1.0 - smoothstep(0.3, 0.36, q.y)) * step(0.1, q.z);
    float band = smoothstep(0.62, 0.85, sin(p.y * 15.0 + p.z * 4.0 + sin(p.x * 5.0))) * step(0.12, headD(q)) * (1.0 - step(0.25, p.z) * step(abs(p.x), 0.3));
    alb = mix(alb, lin(uStripe), max(mark, band * 0.6));
    // cream muzzle, chest, paws
    float muzzle = 1.0 - smoothstep(0.9, 1.15, length((qs - vec3(0.11, -0.16, 0.33)) / vec3(0.17, 0.12, 0.13)));
    float chest = (uSleep < 0.5 ? 1.0 : 0.0) * (1.0 - smoothstep(0.8, 1.1, length((p - vec3(0.0, 0.8, 0.4)) / vec3(0.2, 0.34, 0.3))));
    float paws = 1.0 - smoothstep(0.12, 0.17, p.y);
    alb = mix(alb, cream, clamp(max(muzzle, max(chest, paws)), 0.0, 1.0));
    // inner ear
    vec3 e = earSpace(q);
    float inner = step(earD(q), 0.012) * step(0.04, e.z) * (1.0 - smoothstep(0.07, 0.1, abs(e.x) + e.y * 0.22)) * smoothstep(0.02, 0.08, e.y);
    alb = mix(alb, pink, inner);
  }

  float dif = clamp((dot(n, L) + 0.3) / 1.3, 0.0, 1.0);                 // wrapped: soft like fur
  float sh = softShadow(p + n * 0.01, L);
  float ao = calcAO(p, n);
  float sky = 0.55 + 0.45 * n.y;
  float fre = pow(clamp(1.0 + dot(n, rd), 0.0, 1.0), 2.5);
  vec3 col = alb * (lin(vec3(1.0, 0.95, 0.88)) * 2.6 * dif * mix(0.35, 1.0, sh)
                  + lin(vec3(0.55, 0.62, 0.85)) * 0.7 * sky * ao);
  col += lin(uRim) * fre * ao * 0.55;                                    // coloured rim from the site's glow
  col += alb * fre * 0.25;                                              // velvety sheen
  vec3 hv = normalize(L - rd);
  col += gloss * (pow(max(dot(n, hv), 0.0), 120.0) * 4.0 + pow(max(dot(n, normalize(vec3(0.6, 0.3, 1.0) - rd)), 0.0), 200.0) * 2.0) * sh;
  return col;
}

void main(){
  float t = uTime;
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro, ta, C; float f, R;
  if (uSleep < 0.5) {
    gHead = vec3(0.0, 1.4 + 0.01 * sin(t * 2.2), 0.1);
    gYaw = -uLook.x * 0.6; gPitch = uLook.y * 0.3; gRoll = uLook.x * 0.12 + 0.04 * sin(t * 0.7);
    ro = vec3(0.0, 1.6, 4.6); ta = vec3(0.0, 1.0, 0.0); f = 1.95; C = vec3(-0.05, 1.0, 0.0); R = 1.32;
  } else {
    gHead = vec3(-0.08, 0.66 + 0.012 * sin(t * 1.3), 0.34);
    gYaw = 0.25; gPitch = 0.22; gRoll = 0.32;
    ro = vec3(0.0, 1.45, 4.6); ta = vec3(0.0, 0.62, 0.0); f = 2.5; C = vec3(0.0, 0.5, 0.05); R = 1.2;
  }
  vec3 fw = normalize(ta - ro), rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0))), up = cross(rt, fw);
  vec3 rd = normalize(uv.x * rt + uv.y * up + f * fw);
  vec3 L = normalize(vec3(-0.55, 0.85, 0.65));
  float px = 1.0 / (uRes.y * f);

  // cat: march inside its bounding sphere, remembering the closest miss for soft anti-aliased edges
  float catA = 0.0; vec3 catC = vec3(0.0);
  vec3 oc = ro - C; float b = dot(oc, rd), h = b * b - dot(oc, oc) + R * R;
  if (h > 0.0) {
    float tn = max(-b - sqrt(h), 0.01), tf = -b + sqrt(h), tt = tn, best = 1e9, bestT = tn;
    bool hit = false;
    for (int i = 0; i < 96; i++) {
      float d = map(ro + rd * tt);
      if (d / tt < best) { best = d / tt; bestT = tt; }
      if (d < 0.0005 * tt) { hit = true; break; }
      tt += d * 0.85;
      if (tt > tf) break;
    }
    catA = hit ? 1.0 : clamp(0.5 - best / px, 0.0, 1.0);
    if (catA > 0.0) catC = shade(ro + rd * (hit ? tt : bestT), rd, L);
  }

  // ground: only the cat's soft shadow, so it sits on whatever is underneath
  float shA = 0.0;
  if (rd.y < 0.0) {
    vec3 g = ro + rd * (-ro.y / rd.y);
    float fade = 1.0 - smoothstep(0.5, 1.4, length(g.xz - C.xz));
    if (fade > 0.0) shA = fade * max((1.0 - softShadow(g, L)) * 0.45, exp(-max(map(g), 0.0) * 9.0) * 0.55);
  }

  vec3 col = 1.0 - exp(-catC * 1.1);         // gentle tone map
  col = pow(col, vec3(1.0 / 2.2));
  float a = catA + shA * (1.0 - catA);
  gl_FragColor = vec4(col * catA, a);       // premultiplied alpha
}`;

const FURS = {
  orange: { fur: [1.0, 0.66, 0.36], stripe: [0.86, 0.42, 0.16], eye: [0.62, 0.86, 0.3] },
  white: { fur: [0.97, 0.96, 1.0], stripe: [0.88, 0.86, 0.94], eye: [0.35, 0.7, 1.0] },
  grey: { fur: [0.58, 0.6, 0.68], stripe: [0.36, 0.38, 0.46], eye: [1.0, 0.78, 0.25] },
};

const RIM = [0.13, 0.83, 0.93]; // the site's cyan glow (#22d3ee) catching the fur edges

export default function Cat3D({ fur = 'orange', sleep = false, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current.querySelector('canvas');
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl || gl.isContextLost()) {
      ref.current.style.display = 'none'; // no WebGL: no cat, nothing broken
      return;
    }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    try {
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) {
      console.warn('Cat3D disabled:', e.message);
      ref.current.style.display = 'none';
      return;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(
      ['uRes', 'uLook', 'uTime', 'uSleep', 'uOpen', 'uEar', 'uFur', 'uStripe', 'uEye', 'uRim'].map((k) => [k, gl.getUniformLocation(prog, k)])
    );
    const look = FURS[fur];
    gl.uniform3fv(u.uFur, look.fur);
    gl.uniform3fv(u.uStripe, look.stripe);
    gl.uniform3fv(u.uEye, look.eye);
    gl.uniform3fv(u.uRim, RIM);
    gl.uniform1f(u.uSleep, sleep ? 1 : 0);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf = 0, last = -1e9, running = false;
    const aim = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
    let nextBlink = start + 2500, nextTwitch = start + 4000, twitchAt = -1e9;

    const draw = (now) => {
      cur.x += (aim.x - cur.x) * 0.12;
      cur.y += (aim.y - cur.y) * 0.12;
      if (now > nextBlink + 160) nextBlink = now + 2200 + Math.random() * 4000;
      const b = (now - nextBlink) / 160; // 0..1 during a blink
      const open = sleep ? 0 : b > 0 && b < 1 ? Math.abs(1 - 2 * b) : 1;
      if (now > nextTwitch) { twitchAt = now; nextTwitch = now + 3000 + Math.random() * 5000; }
      const tw = (now - twitchAt) / 260;
      gl.uniform1f(u.uTime, still ? 1 : (now - start) / 1000);
      gl.uniform1f(u.uOpen, still && !sleep ? 1 : open);
      gl.uniform1f(u.uEar, tw > 0 && tw < 1 ? Math.sin(tw * Math.PI) * 0.35 : 0);
      gl.uniform2f(u.uLook, sleep ? 0 : cur.x, sleep ? 0 : cur.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (now) => {
      if (running && !still) raf = requestAnimationFrame(frame);
      if (!still && now - last < 30) return; // ~30 fps is plenty for a breathing cat, and kinder to batteries
      last = now;
      draw(now);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2); // crisp on 4K/retina without rendering 9x the pixels at 3x
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      if (!running || still) draw(performance.now());
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // the head follows the pointer, relative to where the cat sits on screen
    const onPointer = (e) => {
      const r = canvas.getBoundingClientRect();
      aim.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.4)));
      aim.y = Math.max(-1, Math.min(1, ((r.top + r.height * 0.35) - e.clientY) / (window.innerHeight * 0.5)));
    };
    if (!sleep && !still) window.addEventListener('pointermove', onPointer, { passive: true });

    // animate only while on screen
    const io = new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(frame);
    });
    io.observe(canvas);

    const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); ref.current.style.display = 'none'; };
    canvas.addEventListener('webglcontextlost', onLost);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      window.removeEventListener('pointermove', onPointer);
    };
  }, [fur, sleep]);

  return (
    <span ref={ref} className={`cat3d ${className}`} aria-hidden="true">
      <canvas />
      {/* paw prints it left walking here (the paw from the GitHub README divider) */}
      <span className="cat3d-trail">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <svg key={i} viewBox="-11 -14 22 26" style={{ '--i': i }}>
            <ellipse cx="0" cy="4" rx="7" ry="6" />
            <circle cx="-7" cy="-5" r="3" />
            <circle cx="-2.5" cy="-9.5" r="3" />
            <circle cx="2.5" cy="-9.5" r="3" />
            <circle cx="7" cy="-5" r="3" />
          </svg>
        ))}
      </span>
      {sleep && (
        <span className="cat3d-zz">
          <i>z</i>
          <i>z</i>
        </span>
      )}
    </span>
  );
}
