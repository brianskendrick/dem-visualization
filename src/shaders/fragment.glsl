/* #define MAXSPHERES 140 */
varying float      isBoarder;
varying float      onWall;
varying vec2       vUv;
varying vec3       our_norm;
varying vec3       our_pos;
varying float      wallT;
/* varying float      isTrim; */
uniform bool       isSphere;
uniform bool       sunOn;
uniform bool       ambienceOn;
uniform bool       borderOn;
uniform bool       isSand;
uniform bool       isWall;
uniform bool       hasMask;
uniform bool       hasHeightMap;
uniform vec3       sunColor;
uniform vec3       sunDir;
uniform vec3       bandLimits;
uniform vec3       defaultColor;
uniform vec4       comuneOn;
/* uniform vec3       meshes[3]; // manually update based off js */
uniform float      sphereCount;
uniform float      sphereRad;
uniform vec3       spherePos; // manually update based off js */
uniform float      time;
uniform float      opacity;
uniform sampler2D  heightMap;
uniform sampler2D  mask;
uniform sampler2D  textureMap;

float random(vec2 p);

vec3 colorBand(float z);

/* vec3 setSandColor(); */

vec3 setShade();

float calcShade(vec3 O,vec3 D, vec3 C,float r);

void main() {
    float z           = texture(heightMap, vUv).r;
    float newOpacity  = opacity;


    if (hasHeightMap && z <= 0.0) discard;

    if (hasMask) {
        if (!borderOn) discard;
       /* float toShow = texture(mask, vUv).r * 255.0 + 0.5; */
        int toShow = int(texture(mask, vUv).r * 255.0 + 0.5);
        if (toShow == 4) {
            if (comuneOn.x < 0.5) discard;
        } else if (toShow == 3) {
            if (comuneOn.y < 0.5) discard;
        } else if (toShow == 2) {
            if (comuneOn.z < 0.5) discard;
        } else if (toShow == 1) {
            if (comuneOn.w < 0.5) discard;
        } else if (toShow <= 0) {
            discard;
        }
    }

    if (isWall) {
        if (!borderOn || wallT < 0.01) discard;
        gl_FragColor = vec4(vec3(wallT), 1.0);
        return;
    }

    vec3  shade       = vec3(1.0);
    vec3  newSunColor = sunColor;
    float intensity   = max(dot(normalize(our_norm), normalize(sunDir)), 0.0);

    vec3 colorTotal = defaultColor;

    if (isSphere) {
        colorTotal = texture(textureMap, vUv).rgb;
    } else if (!hasMask) {
        colorTotal = colorBand(z);
    }

    /* } else if (isTrim > 0.5) { */
    /*     if (isSand) colorTotal = setSandColor(); */
        /* if (z <= 0.0) { */
        /*     /1* newOpacity = 0.8; *1/ */
        /*     /1* colorTotal = defaultColor; *1/ */
        /* } else { */
        /*     colorTotal = colorBand(z); */
        /* } */
    /* } */


    if (!isSphere) {
        shade = setShade();
    }
    /* shade = setShade(); */

    if (onWall > 0.5) {
        gl_FragColor = vec4(colorTotal, 1.0);
        return;
    }

    // Intensity setup from ChatGPT; light changed with camera movement for sun
    // with other code I attempted from class.
    float sun        = sunOn ? 1.0 : 0.0;
    float ambience   = 0.5;
    if (!ambienceOn) ambience = 0.0;
    float multiplier = 0.7;
    colorTotal = colorTotal * newSunColor * (ambience + sun * intensity * multiplier * shade);

    gl_FragColor = vec4(colorTotal, newOpacity);
}

// from internet
float random(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

vec3 colorBand(float z) {
    float t = 0.0;
    if (z > bandLimits.z) {
        t = (z - bandLimits.z) / (1.0 - bandLimits.z);     // sets scaling based on range
        return mix(vec3(0.45, 0.45, 0.45), vec3(1.0), t);  // mix: sets which value in the gradient
    } else if (z > bandLimits.y) {
        t = (z - bandLimits.y) / (bandLimits.z - bandLimits.y);
        return vec3(0.13, 0.55, 0.13) * mix(1.0, 0.8, t);
    } else {
        t = (z - bandLimits.x) / (bandLimits.y - bandLimits.x);
        return vec3(0.80, 0.80, 0.10) * mix(1.0, 0.5, t);
    }
}

vec3 setSandColor() {
    float randF = random(our_pos.xy);
    if (randF > 0.9)
        return vec3(0.886, 0.792, 0.616);
    else if (randF > 0.5)
        return vec3(0.961, 0.949, 0.922);
    else if (randF > 0.01)
        return vec3(0.824, 0.706, 0.549);
}

float calcShade(vec3 O,vec3 D, vec3 C,float r){
  vec3 L=(O-C); // Line from our point to the center of the sphere

  vec3 ND=D/length(D);
  float a = dot(ND,ND);
  float b = 2.0 * dot(ND,L);
  float c = (dot(L,L)) - (r * r);

  float disc = b * b - 4.0 * a * c;
  if (disc<=0.0) return 1.0; // No solutions return no shading

  float sqrt_disc = sqrt(disc);
  float t1 = (-b - sqrt_disc) / (2.0 * a);
  float t2 = (-b + sqrt_disc) / (2.0 * a);
  if ((t1>=0.0 ) || (t2>=0.0 )) return 0.0;
  else return 1.0;
}

vec3 setShade() {
    vec3 color = vec3(1.0);
    if (sunDir.y <= 0.0) return color;       // sun below horizon: no direct light anyway
    vec3 dir = normalize(sunDir);
    float impacted = 1.0;
    impacted *= calcShade(our_pos, dir, spherePos, sphereRad);
    color*=impacted;

    return color;
}


