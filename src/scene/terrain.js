export const groundFragment = /* glsl */ `
  varying vec2 vGround;
  uniform float uDistance;
  uniform float uClock;
  uniform float uMaterial;
  uniform float uBank;
  uniform vec3 uRoad;
  uniform vec3 uVerge;
  uniform vec3 uWater;
  uniform vec3 uFog;
  float noise(vec2 cell) { return fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453); }
  float seam(float coordinate, float width) {
    float between = fract(coordinate);
    return 1.0 - smoothstep(0.003, width, min(between, 1.0 - between));
  }
  void main() {
    float track = -vGround.y + uDistance;
    float x = vGround.x;
    float shoulder = smoothstep(2.75, 3.38, abs(x));
    float edge = 1.0 - smoothstep(0.035, 0.10, abs(abs(x) - 2.95));
    float roadGrain = (noise(floor(vec2(x, track) * 32.0)) - 0.5) * 0.046;
    float joint = 0.0;
    if (uMaterial > 0.5 && uMaterial < 2.5) {
      float smallTiles = step(1.5, uMaterial);
      float row = track * mix(0.94, 1.56, smallTiles);
      float column = x * mix(0.72, 0.96, smallTiles) + 0.5 * mod(floor(row), 2.0);
      joint = max(seam(row, 0.045), seam(column, 0.036)) * 0.20;
      roadGrain += (noise(vec2(floor(row), floor(column))) - 0.5) * 0.048;
    } else if (uMaterial > 2.5 && uMaterial < 3.5) {
      joint = seam(track * 2.19, 0.056) * 0.33;
      roadGrain += (noise(vec2(floor(track * 2.19), 32.0)) - 0.5) * 0.11;
    }
    vec3 road = uRoad * (1.0 - joint) + roadGrain;
    road = mix(road, road * 1.12, edge * step(0.50, uMaterial) * 0.60);

    float waterX = uBank > 1.5 ? abs(x) : x * sign(uBank);
    float shore = (uBank > 1.5 ? 3.26 : 4.8) + 0.18 * sin(track * 0.20);
    float sea = step(0.5, abs(uBank)) * smoothstep(shore - 0.20, shore + 0.37, waterX);
    float foam = (1.0 - smoothstep(0.025, 0.15, abs(waterX - shore))) * sea;
    float darkWave = sin(waterX * 3.8 + track * 0.58 + uClock * 1.25);
    float gleam = pow(0.5 + 0.5 * darkWave, 8.0) * 0.065;
    vec3 sideColor = mix(uVerge + roadGrain * 0.55, uWater + gleam, sea);
    sideColor = mix(sideColor, vec3(0.85, 0.80, 0.75), foam * 0.31);
    vec3 color = mix(road, sideColor, shoulder);

    float lane = 1.0 - smoothstep(0.014, 0.043, abs(abs(x) - 0.88));
    float dash = smoothstep(0.35, 0.41, fract(track * 0.34)) * (1.0 - smoothstep(0.68, 0.73, fract(track * 0.34)));
    color = mix(color, vec3(0.99, 0.86, 0.69), lane * dash * mix(0.18, 0.36, step(3.5, uMaterial)));

    float depth = -vGround.y;
    float horizon = smoothstep(29.0, 95.0, depth);
    float opacity = 1.0 - smoothstep(39.0, 100.0, depth);
    gl_FragColor = vec4(mix(color, uFog, horizon), opacity);
  }
`;
