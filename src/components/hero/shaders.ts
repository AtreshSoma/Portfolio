/*
 * GLSL ES 1.00 so the same program runs on WebGL 1 and 2 (7 attributes, under the guaranteed 8).
 * Positions are CSS pixels with y pointing down; the vertex shader maps to clip space itself.
 *
 *   aHomeA / aHomeB  position (px) + tilt depth (px) on the smile and on the wink-and-point
 *   aColorA / aColorB the painting's colour at each of those positions
 *   aA, aB           target end points: a node point (aA == aB, offset baked in) or an edge's ends
 *   aMeta            x seed, y kind (0 node, 1 edge, 2 ambient), z along at aA, w along at aB
 */
export const vertexShader = /* glsl */ `
precision highp float;

attribute vec3 aHomeA;
attribute vec3 aHomeB;
attribute vec3 aColorA;
attribute vec3 aColorB;
attribute vec2 aA;
attribute vec2 aB;
attribute vec4 aMeta;

uniform vec2 uRes;
uniform vec2 uCenter;
uniform vec3 uBox;          // portrait box: left, top, size (px)
uniform vec2 uTilt;
uniform float uTime;
uniform float uMorph;       // 0 portrait → 1 architecture
uniform float uFlow;        // streams running along the wires
uniform float uIntro;       // first-appearance shimmer
uniform float uExpr;        // 0 smile → 1 wink and point
uniform float uVertical;    // 1 when the diagram reads top to bottom (portrait screens)
uniform vec2 uPointer;
uniform float uPointerOn;
uniform float uDotHome;
uniform float uDpr;
uniform vec3 uCobalt;
uniform vec3 uGold;
uniform vec3 uMid;
uniform vec3 uAmbient;

varying vec3 vColor;
varying float vAlpha;

const float PI = 3.14159265;
float easeInOut(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }
float hash(float n) { return fract(sin(n * 91.345) * 47453.21); }

// Node-graph wire: a cubic whose tangents follow the flow direction, so fan-ins and fan-outs curve
// smoothly into each node while the backbone stays perfectly straight.
vec2 wire(vec2 a, vec2 b, float s) {
  vec2 d = b - a;
  vec2 c1 = a + (uVertical > 0.5 ? vec2(0.0, d.y * 0.55) : vec2(d.x * 0.55, 0.0));
  vec2 c2 = b - (uVertical > 0.5 ? vec2(0.0, d.y * 0.55) : vec2(d.x * 0.55, 0.0));
  float u = 1.0 - s;
  return u * u * u * a + 3.0 * u * u * s * c1 + 3.0 * u * s * s * c2 + s * s * s * b;
}

vec3 ramp(float along) {
  return along < 0.5 ? mix(uCobalt, uMid, smoothstep(0.15, 0.5, along)) : mix(uMid, uGold, smoothstep(0.5, 0.9, along));
}

void main() {
  float seed = aMeta.x;
  float kind = aMeta.y;

  // ---- Expression: each point crosses from the smile to the wink on its own beat (a ripple),
  // lifting slightly toward the viewer mid-way so the change reads as one gesture.
  float te = smoothstep(0.0, 1.0, clamp(uExpr * 1.3 - seed * 0.3, 0.0, 1.0));
  vec3 h = mix(aHomeA, aHomeB, te);
  h.z += sin(te * PI) * 40.0;
  vec3 paint = mix(aColorA, aColorB, te);

  // ---- Tilt about the portrait centre, with a light perspective.
  vec2 local = h.xy - uCenter;
  float cy = cos(uTilt.x), sy = sin(uTilt.x);
  float cx = cos(uTilt.y), sx = sin(uTilt.y);
  vec3 r = vec3(local.x * cy + h.z * sy, local.y, -local.x * sy + h.z * cy);
  r = vec3(r.x, r.y * cx - r.z * sx, r.y * sx + r.z * cx);
  float persp = 1400.0 / (1400.0 - r.z);
  vec2 home = uCenter + r.xy * persp;

  float wave = clamp(uIntro * 1.6 - (h.x / uRes.x) * 0.6 - seed * 0.2, 0.0, 1.0);
  float kick = sin(wave * PI) * (1.0 - wave * 0.4);
  // Shimmer amplitude scales with the portrait (about 1% of its size), so phones stay legible.
  home += vec2(hash(seed * 13.0) - 0.5, hash(seed * 29.0) - 0.5) * uBox.z * 0.012 * kick;

  // ---- Target in the architecture.
  vec2 target;
  float along;
  if (kind > 0.5 && kind < 1.5) {
    float s = fract(seed * 7.13 + uTime * 0.07 * uFlow);
    vec2 d = aB - aA;
    vec2 n = normalize(vec2(-d.y, d.x) + 1e-5);
    target = wire(aA, aB, s) + n * (hash(seed * 5.1) - 0.5) * 3.5;
    along = mix(aMeta.z, aMeta.w, s);
  } else if (kind > 1.5) {
    target = aA + vec2(sin(uTime * 0.2 + seed * 40.0), cos(uTime * 0.17 + seed * 30.0)) * 10.0;
    along = 0.5;
  } else {
    target = aA + vec2(sin(uTime * 0.8 + seed * 50.0), cos(uTime * 0.7 + seed * 70.0)) * 0.8 * uFlow;
    along = aMeta.z;
  }

  // ---- Build order: the pipeline assembles source-first, decisions last, like data moving
  // through it. Each point travels on a gentle arc to one side of its straight path.
  float buildAlong = kind > 1.5 ? seed : mix(aMeta.z, aMeta.w, fract(seed * 7.13));
  float delay = buildAlong * 0.42 + seed * 0.1;
  float t = easeInOut(clamp((uMorph - delay) / 0.48, 0.0, 1.0));
  vec2 path = target - home;
  vec2 pn = normalize(vec2(-path.y, path.x) + 1e-5);
  vec2 pos = mix(home, target, t) + pn * sin(t * PI) * length(path) * (hash(seed * 17.0) - 0.5) * 0.32;

  // ---- Pointer lens: lift and part slightly, never punch a hole.
  vec2 dp = pos - uPointer;
  float lens = exp(-dot(dp, dp) / 5200.0) * uPointerOn;
  pos += normalize(dp + 1e-4) * lens * mix(4.0, 14.0, t);

  gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);

  float targetSize = kind < 0.5 ? 2.3 : (kind < 1.5 ? 1.7 : 1.3);
  gl_PointSize = mix(uDotHome * persp, targetSize * uDpr, t) * (1.0 + lens * 0.5 + kick * 0.35);

  vec3 arch = kind > 1.5 ? uAmbient : ramp(along);
  vColor = mix(paint, arch, smoothstep(0.1, 0.8, t));
  vColor = mix(vColor, uGold, clamp(lens * 0.3 + kick * 0.22, 0.0, 0.35));

  // Base dissolve on the portrait so it melts into the page instead of ending on a crop.
  float base = smoothstep(1.0, 0.76, (h.y - uBox.y) / uBox.z);
  float homeAlpha = base * step(seed, base * 1.25);
  float archAlpha = kind > 1.5 ? 0.28 : 0.95;
  vAlpha = mix(homeAlpha, archAlpha, t) * mix(1.0, 0.8, sin(t * PI));
}
`

export const fragmentShader = /* glsl */ `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vColor, smoothstep(0.5, 0.3, d) * vAlpha);
}
`
