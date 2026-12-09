varying vec2       vUv;
varying vec3       our_norm;
varying vec3       our_pos;
varying float      wallT;
varying float      onWall;
/* varying float      isTrim; */
uniform float      time;
uniform float      baseHeight;
uniform float      heightScale;
uniform bool       hasHeightMap;
uniform bool       isSphere;
uniform bool       isSand;
uniform bool       isWall;
uniform bool       hasMask;
uniform bool       heightOn;
uniform sampler2D  heightMap;
uniform sampler2D  mask;
uniform vec2       planeSize;
uniform vec2       texelSize;
uniform vec3       bandLimits;
/* #define PI 3.14159265359 */

struct PositionData {
    vec3  normCalc;
    float newZ;
};

PositionData buildMap(float samp);

float borderCheck();

/* PositionData buildTrim(vec2 p, float  f); */

PositionData sphere();

/* float trimmedArea(vec2 p, float f); */

/* float wave(float x, float amp, float freq, float phase); */

/* vec3 waveNormal(vec2 p, float f); */

void main() {
    wallT = 0.0;
    PositionData posData;
    vec3 pos = position;
    /* isTrim   = 0.0; */

    if (isSphere) {
        vUv     = uv;
        posData = sphere();
    } else {
        vUv        = uv + 0.5 * texelSize;
        float samp = texture(heightMap, vUv).r;
        posData    = buildMap(samp);
    }
    /* if (samp <= bandLimits.x) { */
        /* isTrim = 1.0; */
        /* if (isSand) posData = buildTrim(pos.xy, 1.0); */
        /* else posData = buildTrim(pos.xy, 0.0); */
    /* } */

    if (!isSphere)
        pos.z += posData.newZ;
    else
        pos.y += posData.newZ;

    if (isWall) {
        wallT  = borderCheck();
        pos.z += wallT * 20.0;     // 0 for normal vertices, 20 for border vertices
    }

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    our_pos       = worldPos.xyz;
    our_norm      = mat3(modelMatrix) * posData.normCalc;
    gl_Position   = projectionMatrix * viewMatrix * worldPos;
}

PositionData buildMap(float samp) {
    PositionData posData;

    float u = vUv.x;
    float v = vUv.y;

    // 2 pairs points equidistant from pixel - hori & vert
    vec2 vertexHa = vec2(u - texelSize.x, v);
    vec2 vertexHb = vec2(u + texelSize.x, v);
    vec2 vertexVa = vec2(u, v + texelSize.y);
    vec2 vertexVb = vec2(u, v - texelSize.y);

    // take height sample from 4 neighboring pts
    float sampL = texture(heightMap, vertexHa).r;
    float sampR = texture(heightMap, vertexHb).r;
    float sampU = texture(heightMap, vertexVa).r;
    float sampD = texture(heightMap, vertexVb).r;

    // remove if neighbor is a borderwall
    float lowestPt  = min(min(sampL, sampR), min(sampU, sampD));
    float highestPt = max(max(sampL, sampR), max(sampU, sampD));

    if (lowestPt <= 0.0 && highestPt > 0.0)
        onWall = 1.0;
    else
        onWall = 0.0;

    // create 2 vertices: hori & vert
    vec3 horizontal = vec3(2.0 * texelSize.x * planeSize.x, 0.0, (sampR-sampL) * heightScale);
    vec3 vertical   = vec3(0.0, 2.0 * texelSize.y * planeSize.y, (sampU-sampD) * heightScale);

    vec3 normCalc = normalize(cross(horizontal, vertical));
    // check above this point

    float newZ = samp + baseHeight;
    newZ *= heightScale;

    if (heightOn) {
        posData.normCalc = normCalc;
        posData.newZ     = newZ;
    } else {
        posData.normCalc = normal;
        posData.newZ     = baseHeight;
    }

    return posData;
}

float borderCheck() {
    float u = vUv.x;
    float v = vUv.y;

    // own value and 4 neighbors from the mask
    float maskC = texture(mask, vUv).r;
    float maskL = texture(mask, vec2(u - texelSize.x, v)).r;
    float maskR = texture(mask, vec2(u + texelSize.x, v)).r;
    float maskU = texture(mask, vec2(u, v + texelSize.y)).r;
    float maskD = texture(mask, vec2(u, v - texelSize.y)).r;

    float lowestM = min(min(maskL, maskR), min(maskU, maskD));

    // inside a commune, touching outside
    if (maskC > 0.0 && lowestM <= 0.0) return 1.0;
    return 0.0;

    if (maskC > 0.0 && lowestM <= 0.0) return 1.0;  // inside, touching outside
    return 0.0;
}

/* PositionData buildTrim(vec2 p, float  f) { */
/*     PositionData posData; */
/*     posData.newZ     = baseHeight * heightScale + trimmedArea(p, f); */
/*     posData.normCalc = waveNormal(p, f); */

/*     return posData; */
/* } */

PositionData sphere() {
    PositionData posData;
    posData.newZ = 0.0;
    posData.normCalc = normalize(position);

    return posData;
}

/* float trimmedArea(vec2 p, float f) { */
/*     float amp       = 4.00; */
/*     float freq      = 0.02; */
/*     float speed     = 0.50; */
/*     float snakeAmp  = 1.50; */
/*     float snakeFreq = 0.02; */
/*     float newZ      = 0.00; */
/*     float t = time; */

/*     if (f > 0.5) t = 1.0; */
/*     newZ      += wave(p.x, amp, freq, -speed*t); */
/*     float phi  = wave(p.y,snakeAmp,snakeFreq,0.0); */
/*     newZ      += wave(p.x, amp, freq, phi); */
/*     if (f > 0.5) newZ += wave(p.y, amp, freq, phi);; */

/*     return newZ; */
/* } */

/* float wave(float x, float amp, float freq, float phase) { */
/*     return amp * sin(freq * x + phase); */
/* } */

/* vec3 waveNormal(vec2 p, float f) { */
/*     // Claude - updated the wave derivative to be universal */
/*     const float e = 0.1; */
/*     float dx = trimmedArea(p + vec2(e, 0.0), f) - trimmedArea(p - vec2(e, 0.0), f); */
/*     float dy = trimmedArea(p + vec2(0.0, e), f) - trimmedArea(p - vec2(0.0, e), f); */
/*     return normalize(vec3(-dx, -dy, 2.0 * e)); */
/* } */

