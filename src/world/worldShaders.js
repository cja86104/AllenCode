// @ts-check

/** How fast a stand's code rises, in world units per millisecond (0.35 a second). */
const FLOW_SPEED = '0.00035';
/** How fast the road's code runs forward, in world units per millisecond (0.6 a second, Chris 2026-11-16). */
const ROAD_SPEED = '0.0006';

/**
 * The code world: every glyph is a point in 3D (Code world prototype, Task P2). Its on-screen size
 * follows its distance, it fades into the dark with distance (fog) and very close to the camera,
 * and ember sparks twinkle; up to four ranges of glyphs fade on their own (P4, W2.4, R3), and one glyph, a cursor, can move and blink (W2.3), a stand's code flows up between its posts (R5), and the road's code runs forward along it (2026-11-16). The fragment shader is the field's (src/field/shaders.js): characters
 * stay characters.
 */
// In the shader: One glyph (an unfinished file's cursor) can be moved and blinked on its own.
// A stand's code rises up its column from the ground and wraps (R5), fading in at the foot and out
// at the top.
// A negative loop (an inner page's word, 2026-11-17) is one belt: every glyph moves by the same
// distance, each wrapping where its distance along the belt is a whole number of loops, fading in and
// out at the belt's ends, so the letters stay whole as they run forward.
// The road's code runs forward along its stretch of road (Chris, 2026-11-16: "a moving pathway"),
// each character over its own loop from its own point in it, fading in and out at the loop's ends.
// The atlas draws a glyph at two thirds of its cell, so the cell is 1.5 times the glyph's size.
// Up to four ranges of glyphs fade on their own: a landmark under its chapter's box, the world's
// editor while the gate plays, an unfinished file's code not typed yet.
// A road landmark's code until the visitor has passed it, then its picture (R4).
export const WORLD_VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in float aGlyph;
layout(location = 2) in vec4 aColor;
layout(location = 3) in float aSize;
layout(location = 4) in float aTag;
layout(location = 5) in float aFlow;
layout(location = 6) in vec4 aStream;

uniform mat4 uViewProjection;
uniform float uProjScale;
uniform float uViewportHeight;
uniform float uPixelRatio;
uniform float uTime;
uniform float uFogNear;
uniform float uFogFar;
uniform vec3 uHazeColor;
uniform float uHazeTint;
uniform int uFadeFrom[4];
uniform int uFadeTo[4];
uniform float uFadeAmount[4];
uniform int uPassed;
uniform int uCursorIndex;
uniform vec3 uCursorPosition;
uniform float uCursorOn;

out float vGlyph;
out float vAlpha;
out vec3 vColor;

void main() {
  bool cursor = gl_VertexID == uCursorIndex;
  vec3 position = cursor ? uCursorPosition : aPosition;
  float flowing = 1.0;
  if (aFlow < 0.0) {
    float depth = (uViewProjection * vec4(position,1.)).w;
    float rise = 1.0 - smoothstep(23.0-aFlow,31.0-aFlow,depth);
    position.y *= rise;
    position.x = mix(sign(position.x)*3.75,position.x,rise);
    position.z += (1.0-rise)*(-aFlow);
    flowing = smoothstep(0.0,0.4,rise)*(1.0-smoothstep(0.0,1.0,1.0-depth/9.0));
  }
  if (aFlow > 0.0) {
    float s = fract(aPosition.y / aFlow + uTime * ${FLOW_SPEED} / aFlow);
    position.y = s * aFlow;
    flowing = smoothstep(0.0, 0.15, s) * (1.0 - smoothstep(0.85, 1.0, s));
  }
  float seed = fract(sin(dot(aPosition.xz, vec2(12.9898, 78.233))) * 43758.5453);
  if (aStream.w > 0.0) {
    float s = fract(seed + uTime * ${ROAD_SPEED} / aStream.w);
    position += aStream.xyz * (s - 0.5) * aStream.w;
    flowing = smoothstep(0.0, 0.1, s) * (1.0 - smoothstep(0.9, 1.0, s));
  } else if (aStream.w < 0.0) {
    float loop = -aStream.w;
    float here = dot(position, aStream.xyz) / loop;
    float s = fract(here + uTime * ${ROAD_SPEED} / loop);
    position += aStream.xyz * (s - fract(here)) * loop;
    flowing = smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.92, 1.0, s));
  }
  vec4 clip = uViewProjection * vec4(position, 1.0);
  gl_Position = clip;
  float depth = max(clip.w, 0.0001);
  float size = aSize * 1.5 * uProjScale * uViewportHeight * 0.5 / depth;
  gl_PointSize = min(size * uPixelRatio, 256.0);

  float fog = 1.0 - smoothstep(uFogNear, uFogFar, depth);
  float near = smoothstep(0.25, 1.2, depth);
  float ember = step(0.9, aColor.r) * step(aColor.g, 0.5);
  float twinkle = mix(1.0, 0.55 + 0.45 * sin(uTime * 0.002 + seed * 6.2831), ember);

  vGlyph = aGlyph;
  float faded = 1.0;
  for (int i = 0; i < 4; i += 1) {
    if (gl_VertexID >= uFadeFrom[i] && gl_VertexID < uFadeTo[i]) faded *= uFadeAmount[i];
  }
  float blink = cursor ? uCursorOn : 1.0;
  int place = int(abs(aTag) + 0.5);
  bool passed = place > 0 && place <= uPassed;
  float tagged = aTag > 0.5 ? (passed ? 0.0 : 1.0) : (aTag < -0.5 ? (passed ? 1.0 : 0.0) : 1.0);
  vAlpha = aColor.a * fog * near * twinkle * faded * blink * tagged * flowing * step(0.0, clip.w);
  vColor = mix(aColor.rgb, uHazeColor, smoothstep(uFogNear * 0.6, uFogFar, depth) * uHazeTint);
}
`;

/**
 * A chapter's flight in the world (Code World R3): the field's transformation motion
 * (`TRANSFORM_VERTEX_SHADER` in src/field/shaders.js), same delays, easing, copies emerging, size and
 * colour change, with the start and landing places on a plane in the world. The field's sway and lift
 * (in CSS pixels) run along the plane's right and up directions, scaled to a pixel; the arc also lifts
 * the characters out of the plane toward the camera, through the scene, before they land.
 * Behind a stop's words (2026-11-26, `wordsRect.js`) a flying character is drawn at `uWordsDim` of its
 * alpha: `uWordsRect` is the words' box in clip space (x0, y0, x1, y1), off screen when there are none.
 */
// In the shader: As in the world's glyphs: the atlas draws a glyph at two thirds of its cell.
export const FLIGHT_VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aStart;
layout(location = 1) in vec3 aEnd;
layout(location = 2) in vec4 aMeta;
layout(location = 3) in vec3 aSrcColor;
layout(location = 4) in vec3 aDstColor;

uniform mat4 uViewProjection;
uniform float uProjScale;
uniform float uViewportHeight;
uniform float uPixelRatio;
uniform float uProgress;
uniform float uFromSize;
uniform float uToSize;
uniform vec3 uNormal;
uniform vec3 uRight;
uniform vec3 uUp;
uniform float uLift;
uniform vec4 uWordsRect;
uniform float uWordsDim;

out float vGlyph;
out float vAlpha;
out vec3 vColor;

float easeInOutCubic(float t) {
  return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
}

void main() {
  float glyph = aMeta.x;
  float original = aMeta.y;
  float seed = aMeta.z;
  float row = aMeta.w;
  float delay = row * 0.2 + seed * (original > 0.5 ? 0.04 : 0.12);
  float t = clamp((uProgress - delay) / 0.68, 0.0, 1.0);

  vec3 position = mix(aStart, aEnd, easeInOutCubic(t));
  float arc = sin(t * 3.14159);
  position += uRight * (sin(seed * 6.2831 + t * 4.0) * 70.0 * arc);
  position += uUp * (arc * (80.0 + seed * 160.0));
  position += uNormal * (arc * uLift * (0.6 + 0.8 * seed));
  vec4 clip = uViewProjection * vec4(position, 1.0);
  gl_Position = clip;

  float landed = smoothstep(0.5, 0.95, t);
  float depth = max(clip.w, 0.0001);
  float size = mix(uFromSize, uToSize, landed) * 1.5 * uProjScale * uViewportHeight * 0.5 / depth;
  gl_PointSize = min(size * uPixelRatio, 256.0);
  vGlyph = glyph;
  vAlpha = (original > 0.5 ? 1.0 : smoothstep(0.04, 0.35, t)) * step(0.0, clip.w);
  vec2 onScreen = clip.xy / depth;
  float behindWords = step(uWordsRect.x, onScreen.x) * step(onScreen.x, uWordsRect.z) * step(uWordsRect.y, onScreen.y) * step(onScreen.y, uWordsRect.w);
  vAlpha *= mix(1.0, uWordsDim, behindWords);
  vColor = mix(aSrcColor, aDstColor, landed);
}
`;
