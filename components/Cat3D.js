'use client';

import { useEffect, useRef } from 'react';
import { playMeow } from '@/utils/sound';

// A small 3D cat, ray-marched in one fragment shader (same no-library approach as Universe3D):
// soft-blended shapes, key light with soft shadows, ambient occlusion, velvety fur rim and glossy eyes.
// Rendered at the screen's pixel density (capped at 2x), so it stays sharp on 4K/retina screens.
// Awake cats breathe, blink, flick their tail and turn their head toward the pointer; a sleeping cat curls into a loaf.

const VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes, uLook;
uniform float uTime, uSleep, uOpen, uEar, uHack, uComms;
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
float earD(vec3 q){ return sdCone(earSpace(q), vec3(0.0), vec3(0.0, mix(0.38, 0.45, uHack), 0.0), 0.18, 0.025) / 1.9; } // a touch longer to clear the hood
vec3 eyeSpace(vec3 q){ return vec3(abs(q.x), q.yz) - vec3(0.19, 0.04, 0.33); }
float eyeD(vec3 q){ return sdE(eyeSpace(q), vec3(0.09, max(0.105 * uOpen, 0.014), 0.08)); }
float noseD(vec3 q){ return sdE(q - vec3(0.0, -0.085, 0.43), vec3(0.052, 0.034, 0.036)); }
float sdTorus(vec3 p, float R, float r){ return length(vec2(length(p.xz) - R, p.y)) - r; }

// hacker look: hood up (ears poke through), round coder glasses, drawstrings, and a laptop whose screen lights the face
float sdBox(vec3 p, vec3 b, float r){ vec3 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0) - r; }
float faceCut(vec3 q){ return sdE(q - vec3(0.0, -0.05, 0.44), vec3(0.4, 0.37, 0.42)); }
float hoodUpD(vec3 q){
  float shell = sdE(q - vec3(0.0, 0.03, -0.06), vec3(0.57, 0.52, 0.53));
  return max(max(shell, -faceCut(q)), -(earD(q) - 0.025));       // opening for the face, holes for the ears
}
// lid hinged at the keyboard's far edge, leaning back towards the viewer; we see its back with the logo
vec3 lidSpace(vec3 p){ vec3 l = p - vec3(0.0, 0.07, 1.0); l.yz = rot(-0.25) * l.yz; return l - vec3(0.0, 0.29, 0.0); }
float laptopD(vec3 p){
  float base = sdBox(p - vec3(0.0, 0.035, 0.78), vec3(0.43, 0.018, 0.24), 0.012);
  return min(base, sdBox(lidSpace(p), vec3(0.43, 0.28, 0.01), 0.012));
}
float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0)); }
float codeMark(vec2 u){                                                  // "</>"
  float d = min(seg(u, vec2(-0.11, 0.07), vec2(-0.19, 0.0)), seg(u, vec2(-0.19, 0.0), vec2(-0.11, -0.07)));
  d = min(d, seg(u, vec2(0.035, 0.09), vec2(-0.035, -0.09)));
  return min(d, min(seg(u, vec2(0.11, 0.07), vec2(0.19, 0.0)), seg(u, vec2(0.19, 0.0), vec2(0.11, -0.07))));
}
float glassesD(vec3 q){
  vec3 qs = vec3(abs(q.x), q.yz);
  vec3 e = qs - vec3(0.19, 0.04, 0.435);
  float d = sdTorus(vec3(e.x, e.z, e.y), 0.115, 0.016);
  d = min(d, sdCone(q, vec3(-0.075, 0.07, 0.45), vec3(0.075, 0.07, 0.45), 0.013, 0.013));
  return min(d, sdCone(qs, vec3(0.3, 0.05, 0.42), vec3(0.44, 0.09, 0.02), 0.011, 0.011));
}
float hoodD(vec3 p){ return sdTorus(p - vec3(0.0, 1.03, 0.02), 0.33, 0.1); }
float stringsD(vec3 p){ return sdCone(vec3(abs(p.x), p.yz), vec3(0.1, 0.98, 0.4), vec3(0.12, 0.7, 0.415), 0.017, 0.02); }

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

float tailSit(vec3 p){
  float w = sin(uTime * 1.7);
  return tail(p, vec3(-0.2, 0.12, -0.58), vec3(-0.7, 0.1, -0.28), vec3(-0.8, 0.11, 0.14), vec3(-0.6 + 0.07 * w, 0.2 + 0.14 * w, 0.44));
}

// comms look: a headset with a glowing mic, and the right front paw raised in a wave
vec3 wavePaw(){ float w = sin(uTime * 7.0) * (0.55 + 0.45 * sin(uTime * 0.9)); return vec3(0.44 + 0.05 * w, 1.12 + 0.02 * abs(w), 0.36); }
float armD(vec3 p){
  vec3 P = wavePaw();
  return smin(sdCone(p, vec3(0.2, 0.82, 0.2), P - vec3(0.0, 0.08, 0.0), 0.1, 0.085), sdE(p - P, vec3(0.11, 0.12, 0.09)), 0.05);
}
float micTipD(vec3 q){ return length(q - vec3(-0.16, -0.24, 0.44)) - 0.04; }
float headsetD(vec3 q){
  float cups = sdE(vec3(abs(q.x), q.yz) - vec3(0.53, 0.0, -0.02), vec3(0.085, 0.16, 0.15));
  vec3 b = q - vec3(0.0, 0.02, -0.12);
  float band = max(length(vec2(length(b.xy) - 0.55, b.z)) - 0.035, -b.y);            // arc over the head
  float mic = min(sdCone(q, vec3(-0.56, -0.08, 0.08), vec3(-0.4, -0.22, 0.32), 0.016, 0.016),
                  sdCone(q, vec3(-0.4, -0.22, 0.32), vec3(-0.18, -0.24, 0.43), 0.016, 0.016));
  return min(min(cups, band), min(mic, micTipD(q)));
}

float bodyD(vec3 p){
  float w = sin(uTime * 1.7);
  vec3 s = vec3(abs(p.x), p.yz);
  float d;
  if (uSleep < 0.5) {
    float br = 1.0 + 0.018 * sin(uTime * 2.2);
    d = sdE(p - vec3(0.0, 0.48, -0.08), vec3(0.6, 0.5, 0.56));
    d = smin(d, sdE(p - vec3(0.0, 0.86, 0.05), vec3(0.4, 0.52, 0.36) * br), 0.22);
    vec3 sl = uComms > 0.5 ? vec3(-p.x, p.yz) : s;                     // waving: only the left leg stays down
    d = smin(d, sdCone(sl, vec3(0.17, 0.72, 0.2), vec3(0.19, 0.12, 0.36), 0.105, 0.095), 0.08);  // front legs
    d = smin(d, sdE(sl - vec3(0.19, 0.07, 0.42), vec3(0.125, 0.08, 0.15)), 0.05);              // front paws
    if (uComms > 0.5) d = smin(d, armD(p), 0.06);
    d = smin(d, sdE(s - vec3(0.42, 0.09, 0.14), vec3(0.15, 0.09, 0.25)), 0.09);               // hind feet
    d = smin(d, tailSit(p), 0.06);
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
  if (uHack > 0.5) {
    d = smin(d, hoodD(p), 0.05);
    d = smin(d, hoodUpD(q), 0.03);
    d = min(d, min(laptopD(p), min(glassesD(q), stringsD(p))));
  }
  if (uComms > 0.5) d = min(d, headsetD(q));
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
#define GLOW lin(vec3(0.25, 1.0, 0.7))
#define HOODIE lin(vec3(0.1, 0.11, 0.15))

vec3 shade(vec3 p, vec3 rd, vec3 L){
  vec3 n = calcNormal(p);
  vec3 q = toHead(p);
  vec3 fur = lin(uFur), cream = lin(vec3(1.0, 0.95, 0.9)), pink = lin(vec3(1.0, 0.62, 0.72));
  vec3 alb, emit = vec3(0.0); float gloss = 0.0;
  bool hack = uHack > 0.5;

  if (hack && glassesD(q) < 0.006) {
    alb = vec3(0.012); gloss = 0.9;                                   // black frames
  } else if (hack && laptopD(p) < 0.006) {
    alb = lin(vec3(0.15, 0.16, 0.2)); gloss = 0.5;                    // dark aluminium
    vec3 l = lidSpace(p);
    if (l.z > 0.004) {                                                // back of the lid, facing us: glowing </>
      float m = codeMark(l.xy);
      emit = GLOW * ((1.0 - smoothstep(0.011, 0.018, m)) * 2.2 + exp(-m * 38.0) * 0.35);
    }
  } else if (hack && hoodUpD(q) < 0.006 && headD(q) > 0.004) {
    alb = HOODIE; gloss = 0.05;
    emit = lin(vec3(0.13, 0.83, 0.93)) * (1.0 - smoothstep(0.006, 0.02, abs(faceCut(q)))) * 0.9;   // neon trim round the face
  } else if (hack && stringsD(p) < 0.006) {
    alb = lin(vec3(0.85, 0.88, 0.95));
  } else if (uComms > 0.5 && headsetD(q) < 0.006) {
    alb = lin(vec3(0.08, 0.09, 0.12)); gloss = 0.6;
    vec3 qs = vec3(abs(q.x), q.yz);
    float ring = (1.0 - smoothstep(0.008, 0.018, abs(length(qs.yz - vec2(0.0, -0.02)) - 0.085))) * step(0.57, qs.x);
    float tip = 1.0 - smoothstep(0.0, 0.01, micTipD(q));
    emit = lin(vec3(0.13, 0.83, 0.93)) * (ring * 1.4 + tip * (1.6 + 0.8 * sin(uTime * 3.0)));   // LED rings, pulsing mic
  } else if (eyeD(q) < 0.006) {
    vec3 e = eyeSpace(q);
    float r = length(e.xy / vec2(0.09, 0.105));
    alb = mix(lin(uEye), lin(uEye) * 0.35, smoothstep(0.55, 1.0, r));
    alb = mix(vec3(0.004), alb, smoothstep(0.5, 0.58, r));          // big round pupil
    if (uOpen < 0.3) alb = lin(vec3(0.16, 0.12, 0.2));              // closed: dark lash line
    if (hack) emit = lin(vec3(0.25, 1.0, 0.55)) * 0.55 * smoothstep(0.58, 0.7, r) * (1.0 - smoothstep(0.95, 1.0, r)); // hacker-green glow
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
    float beans = 0.0;
    if (uComms > 0.5) {                                                // the waving paw: cream, with pink toe beans facing us
      vec3 P = wavePaw();
      paws = max(paws, 1.0 - smoothstep(0.1, 0.14, length(p - P)));
      vec2 u = p.xy - P.xy;
      beans = step(length((u - vec2(0.0, -0.03)) / vec2(0.048, 0.036)), 1.0);
      beans = max(beans, step(length(u - vec2(-0.048, 0.035)), 0.023));
      beans = max(beans, step(length(u - vec2(0.0, 0.055)), 0.023));
      beans = max(beans, step(length(u - vec2(0.048, 0.035)), 0.023));
      beans *= step(P.z + 0.04, p.z) * step(length(p - P), 0.14);
    }
    alb = mix(alb, cream, clamp(max(muzzle, max(chest, paws)), 0.0, 1.0));
    alb = mix(alb, pink, beans);
    // inner ear
    vec3 e = earSpace(q);
    float inner = step(earD(q), 0.012) * step(0.04, e.z) * (1.0 - smoothstep(0.07, 0.1, abs(e.x) + e.y * 0.22)) * smoothstep(0.02, 0.08, e.y);
    alb = mix(alb, pink, inner);
    // hoodie over the body (head, paws and tail stay fur)
    if (hack && (hoodD(p) < 0.008 || (headD(q) > 0.03 && p.y > 0.17 && tailSit(p) > 0.02))) alb = HOODIE;
  }

  float dif = clamp((dot(n, L) + 0.3) / 1.3, 0.0, 1.0);                 // wrapped: soft like fur
  float sh = softShadow(p + n * 0.01, L);
  float ao = calcAO(p, n);
  float sky = 0.55 + 0.45 * n.y;
  float fre = pow(clamp(1.0 + dot(n, rd), 0.0, 1.0), 2.5);
  vec3 col = alb * (lin(vec3(1.0, 0.95, 0.88)) * 2.6 * dif * mix(0.35, 1.0, sh)
                  + lin(vec3(0.55, 0.62, 0.85)) * 0.7 * sky * ao);
  col += lin(uRim) * fre * ao * (hack ? 0.3 : 0.55);                    // coloured rim from the site's glow (softer on the black hoodie)
  col += alb * fre * 0.25;                                              // velvety sheen
  vec3 hv = normalize(L - rd);
  col += gloss * (pow(max(dot(n, hv), 0.0), 120.0) * 4.0 + pow(max(dot(n, normalize(vec3(0.6, 0.3, 1.0) - rd)), 0.0), 200.0) * 2.0) * sh;
  if (hack) {                                                         // the screen lights the face from below
    vec3 toS = vec3(0.0, 0.42, 0.95) - p;
    float dist = length(toS);
    float lit = max(dot(n, toS / dist), 0.0) * step(p.z, 0.93) / (1.0 + dist * dist * 1.5);
    col += alb * GLOW * lit * 2.6;
  }
  return col + emit;
}

void main(){
  float t = uTime;
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro, ta, C; float f, R;
  if (uSleep < 0.5) {
    gHead = vec3(0.0, 1.4 + 0.01 * sin(t * 2.2), 0.1);
    gYaw = -uLook.x * 0.6; gPitch = uLook.y * 0.3; gRoll = uLook.x * 0.12 + 0.04 * sin(t * 0.7);
    ro = vec3(0.0, 1.6, 4.6); ta = vec3(0.0, 1.0, 0.0); f = 1.95; C = vec3(-0.05, 1.0, 0.0); R = 1.32;
    if (uHack > 0.5) { ta.y = 1.02; f = 1.72; C = vec3(0.0, 1.0, 0.2); R = 1.62; }   // room for the laptop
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

// rim: the glow colour catching the fur edges (defaults to the site's cyan)
// look: 'plain' or 'hacker' (hood up, glasses, laptop with a glowing </>, face lit by the screen)
// 'comms' (headset with a glowing mic, waving hello)
const PITCH = { orange: 1.05, white: 1.2, grey: 0.95 };

// Click a cat (its body, not the empty canvas around it) and it meows: eyes shut happily (a sleeper wakes),
// an ear flicks and "meow!" pops up. poke: bump this number to make it react from code (e.g. after a form is sent).
export default function Cat3D({ fur = 'orange', sleep = false, rim = '#22d3ee', look = 'plain', poke = 0, className = '' }) {
  const ref = useRef(null);
  const reactRef = useRef(null);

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
      ['uRes', 'uLook', 'uTime', 'uSleep', 'uHack', 'uComms', 'uOpen', 'uEar', 'uFur', 'uStripe', 'uEye', 'uRim'].map((k) => [k, gl.getUniformLocation(prog, k)])
    );
    const coat = FURS[fur];
    gl.uniform3fv(u.uFur, coat.fur);
    gl.uniform3fv(u.uStripe, coat.stripe);
    gl.uniform3fv(u.uEye, coat.eye);
    gl.uniform3fv(u.uRim, [1, 3, 5].map((i) => parseInt(rim.slice(i, i + 2), 16) / 255));
    gl.uniform1f(u.uSleep, sleep ? 1 : 0);
    gl.uniform1f(u.uHack, look === 'hacker' ? 1 : 0);
    gl.uniform1f(u.uComms, look === 'comms' ? 1 : 0);

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf = 0, last = -1e9, running = false;
    const aim = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
    let nextBlink = start + 2500, nextTwitch = start + 4000, twitchAt = -1e9, happyUntil = -1e9;

    const draw = (now) => {
      cur.x += (aim.x - cur.x) * 0.12;
      cur.y += (aim.y - cur.y) * 0.12;
      if (now > nextBlink + 160) nextBlink = now + 2200 + Math.random() * 4000;
      const b = (now - nextBlink) / 160; // 0..1 during a blink
      let open = sleep ? 0 : b > 0 && b < 1 ? Math.abs(1 - 2 * b) : 1;
      if (now < happyUntil) open = sleep ? 1 : 0; // petted: a happy squint, or a sleeper peeks
      if (now > nextTwitch) { twitchAt = now; nextTwitch = now + 3000 + Math.random() * 5000; }
      const tw = (now - twitchAt) / 260;
      gl.uniform1f(u.uTime, still ? 1 : (now - start) / 1000);
      gl.uniform1f(u.uOpen, still && !sleep && now >= happyUntil ? 1 : open);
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

    // meow: only when the pointer lands on the cat itself (read back the pixel's alpha from a fresh frame)
    const meowTag = ref.current.querySelector('.cat3d-meow');
    const react = () => {
      const now = performance.now();
      happyUntil = now + 900;
      twitchAt = now;
      playMeow(PITCH[fur]);
      meowTag.classList.remove('is-on');
      void meowTag.offsetWidth; // restart the pop animation
      meowTag.classList.add('is-on');
      if (!running || still) {
        draw(now);
        setTimeout(() => draw(performance.now()), 950);
      }
    };
    reactRef.current = react;
    const onDown = (e) => {
      const r = canvas.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      draw(performance.now());
      const px = new Uint8Array(4);
      const x = Math.floor(((e.clientX - r.left) / r.width) * canvas.width);
      const y = Math.floor((1 - (e.clientY - r.top) / r.height) * canvas.height);
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      if (px[3] > 160) react(); // the cat, not its soft shadow or the empty canvas
    };
    window.addEventListener('pointerdown', onDown);

    const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); ref.current.style.display = 'none'; };
    canvas.addEventListener('webglcontextlost', onLost);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onDown);
      reactRef.current = null;
    };
  }, [fur, sleep, rim, look]);

  useEffect(() => {
    if (poke) reactRef.current?.();
  }, [poke]);

  return (
    <span ref={ref} className={`cat3d ${className}`} aria-hidden="true">
      <canvas />
      <i className="cat3d-meow">meow!</i>
      {sleep && (
        <span className="cat3d-zz">
          <i>z</i>
          <i>z</i>
        </span>
      )}
    </span>
  );
}
