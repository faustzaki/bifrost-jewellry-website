// The studio both materials look into. World space, y up. The page is light, so
// the room is bright below and around, with dark gaps that give the facets contrast.
const studio = /* glsl */ `
vec3 studio(vec3 d) {
  float az = atan(d.z, d.x);
  float hi = smoothstep(-0.25, 0.35, d.y);
  vec3 c = mix(vec3(0.95, 0.92, 0.88), vec3(0.09, 0.09, 0.095), smoothstep(-0.55, 0.2, d.y));
  float panels = smoothstep(0.05, 0.3, sin(az * 5.0 + 0.6));
  c += panels * hi * vec3(1.5, 1.45, 1.38);
  c *= 1.0 - 0.85 * smoothstep(0.955, 0.985, d.y);
  float key = smoothstep(0.86, 0.9, dot(d, normalize(vec3(-0.55, 0.72, 0.42))));
  c += key * vec3(3.0, 2.85, 2.65);
  float pin = max(0.0, sin(az * 9.0 + 1.0) * sin(d.y * 21.0));
  c += smoothstep(0.9, 0.97, pin) * hi * 9.0;
  return c;
}`;

export const stoneVertex = /* glsl */ `

varying vec3 vPos;
varying vec3 vFacet;
void main() {
  vPos = position;
  vFacet = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// A brilliant cut is convex, so the light path can be traced exactly: from inside,
// the next facet is simply the nearest of its planes. No textures, no BVH.
export const stoneFragment = (max: number, bounces: number) => /* glsl */ `
uniform vec4 uPlanes[${max}];
uniform int uCount;
uniform float uRound;
uniform vec3 uEye;
uniform mat3 uToWorld;
uniform float uTint;
uniform vec3 uAbsorb;
uniform float uIor;
varying vec3 vPos;
varying vec3 vFacet;
${studio}
vec3 sky(vec3 d) { return studio(normalize(uToWorld * d)); }
float fresnel(float c) {
  float f0 = (uIor - 1.0) / (uIor + 1.0);
  f0 *= f0;
  return f0 + (1.0 - f0) * pow(1.0 - c, 5.0);
}

void main() {
  vec3 n = normalize(vFacet);
  vec3 eye = normalize(vPos - uEye);
  float f = fresnel(max(0.0, -dot(eye, n)));
  vec3 color = f * sky(reflect(eye, n));
  vec3 through = vec3(1.0 - f);
  vec3 ro = vPos;
  vec3 rd = refract(eye, n, 1.0 / uIor);
  vec3 absorb = uAbsorb + uTint * vec3(0.02, 0.09, 0.42);

  for (int b = 0; b < ${bounces}; b++) {
    float t = 1e3;
    vec3 fn = n;
    for (int i = 0; i < ${max}; i++) {
      if (i >= uCount) break;
      float dn = dot(uPlanes[i].xyz, rd);
      if (dn > 1e-4) {
        float h = (uPlanes[i].w - dot(uPlanes[i].xyz, ro)) / dn;
        if (h < t && h > -1e-3) { t = h; fn = uPlanes[i].xyz; }
      }
    }
    if (uRound > 0.5) { // a round girdle is a cylinder, not planes
    float a = dot(rd.xz, rd.xz);
    float bq = dot(ro.xz, rd.xz);
    float h = (-bq + sqrt(max(0.0, bq * bq - a * (dot(ro.xz, ro.xz) - 0.99)))) / max(a, 1e-5);
    if (h < t && h > 1e-3) { t = h; vec3 g = ro + rd * h; fn = normalize(vec3(g.x, 0.0, g.z)); }
    }
    t = max(t, 0.0);
    ro += rd * t;
    through *= exp(-absorb * t);

    vec3 g = refract(rd, -fn, uIor);
    float kr = 1.0;
    if (dot(g, g) > 0.0) {
      kr = fresnel(max(0.0, dot(g, fn)));
      vec3 r = refract(rd, -fn, uIor - 0.033);
      vec3 v = refract(rd, -fn, uIor + 0.044);
      vec3 cg = sky(g);
      vec3 cr = dot(r, r) > 0.0 ? sky(r) : cg;
      vec3 cv = dot(v, v) > 0.0 ? sky(v) : vec3(0.0);
      color += through * (1.0 - kr) * vec3(cr.r, cg.g, cv.b);
    }
    through *= kr;
    if (max(through.r, through.b) < 0.02) break;
    rd = reflect(rd, fn);
  }
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const roomVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const roomFragment = /* glsl */ `
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float az = atan(d.z, d.x);
  // White room, two tall softboxes, narrow black flags: bright metal with crisp dark edges.
  vec3 c = mix(vec3(0.95, 0.92, 0.88), vec3(0.62, 0.61, 0.6), smoothstep(-0.6, 0.5, d.y));
  c += smoothstep(0.35, 0.6, sin(az * 2.0 + 0.4)) * smoothstep(-0.5, 0.0, d.y) * vec3(2.1, 2.05, 1.95);
  c *= 1.0 - 0.9 * smoothstep(0.62, 0.8, sin(az * 3.0 + 2.2));
  c += smoothstep(0.8, 0.9, d.y) * 2.4;
  gl_FragColor = vec4(c, 1.0);
}`;
