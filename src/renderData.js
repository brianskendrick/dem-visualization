import * as THREE from 'three';
import { Loader } from './loader.js';

const HEIGHTSCALE  = 50.0;
const BASEHEIGHT   = 0.0;
const VERTEXFILE   = "./src/shaders/vertex.glsl";
const FRAGMENTFILE = "./src/shaders/fragment.glsl";

const ASSETDATA = {
  buzauCounty: {
    file: "./data/buzau.png",
    shape: "plane",
    geoData: {
      width:  1194,
      length: 1303,
      wSegs:  1194,
      lSegs:  1303
    },
    bandLim: new THREE.Vector3(0.000, 0.080, 0.750),
    baseHeightAdd: 0.0,
    opacity: 1.0,
    defaultColor:  new THREE.Color(0.102, 0.369, 0.388),
    transparent: false
  },
  comunes: {
    file:  "./data/comunes.png",
    file2: "./data/buzau.png",
    shape: "plane",
    geoData: {
      width:  1194,
      length: 1303,
      wSegs:  1194,
      lSegs:  1303
    },
    bandLim: new THREE.Vector3(0.0,0.0,0.0),
    baseHeightAdd: 1.0,
    opacity: 1.0,
    defaultColor:  new THREE.Color(0.3, 0.0, 0.7),
    transparent: true
  },
  comuneWalls: {
    file:  "./data/comunes.png",
    file2: "./data/buzau.png",
    shape: "plane",
    geoData: {
      width:  1194,
      length: 1303,
      wSegs:  1194,
      lSegs:  1303
    },
    isWall:        true,
    bandLim:       new THREE.Vector3(0.0,0.0,0.0),
    baseHeightAdd: 1.0,
    opacity:       1.0,
    defaultColor:  new THREE.Color(0.3, 0.0, 0.7),
    depthWrite:    false,
    blending:      THREE.AdditiveBlending,
    transparent:   true
  },
  ziggurat: {
    file: "./data/ziggurat.png",
    shape: "plane",
    geoData: {
      width:  128,
      length: 128,
      wSegs:  128,
      lSegs:  128
    },
    bandLim: new THREE.Vector3(0.000, 0.080, 0.750),
    baseHeightAdd: -10.0,
    opacity: 1.0,
    defaultColor:  new THREE.Color(1.00,0.00,1.00),
    transparent: false
  },
  tower: {
    file: "./data/tower.png",
    shape: "plane",
    geoData: {
      width:  256,
      length: 256,
      wSegs:  256,
      lSegs:  256
    },
    bandLim: new THREE.Vector3(0.000, 0.030, 0.550),
    baseHeightAdd: 0.0,
    opacity: 1.0,
    defaultColor:  new THREE.Color(0.25,0.25,0.25),
    transparent: false
  },
  sandPlane: {
    file: "none",
    shape: "plane",
    isPlane: true,
    isSand: true,
    geoData: {
      width:  1194,
      length: 1303,
      wSegs:  1194,
      lSegs:  1303
    },
    bandLim: new THREE.Vector3(0.0,0.0,0.0),
    baseHeightAdd: -20.0,
    opacity: 1.0,
    defaultColor:  new THREE.Color(0.984, 0.725, 0.584),
    transparent: false
  },
  sphere: {
    file: "./data/deathstar.jpeg",
    shape: "sphere",
    isSphere: true,
    geoData: {
      radius: 10.0,
      wSegs:    32,
      hSegs:    16
    },
    bandLim: new THREE.Vector3(120.0, 150.0, 200.0),
    baseHeightAdd: 35.0,
    opacity: 0.9,
    defaultColor:  new THREE.Color(0.72, 0.72, 0.72),
    transparent: false
  }
};




export class RenderData {
  #loader;          // class Loader for file data (shader code, heightmaps, etc.)
  #assets;          // name of objs in scene at setup (passed into WorldSetup)
  #assetData;       // all available data for assets (used & unused)
  #vertexFile;      // filename
  #fragmentFile;    // filename
  #vertexShader;    // code
  #fragmentShader;  // code
  #heightMaps = {}; // {name: loadedHeightMap}
  #textureMap;      // {name: loadedHeightMap}
  #mask   = {};     // {name: loadedHeightMap}
  #shared;          // shared uniform from world

  constructor(assets, shared) {
    this.#loader       = new Loader();
    this.#assets       = assets;
    this.#assetData    = ASSETDATA;
    this.#vertexFile   = VERTEXFILE;
    this.#fragmentFile = FRAGMENTFILE;
    this.#shared       = shared;
  }

  async loadFiles() {
    // All data available to use after this closes
    // Loads all necessary files for use in meshes: code, images, etc.
    // Currently takes one vertex shader, one fragment shader, array of images
    this.#vertexShader   = await this.#loader.loadShader(this.#vertexFile);
    this.#fragmentShader = await this.#loader.loadShader(this.#fragmentFile);
    for (let i = 0; i < this.#assets.length; i++) {
      const asset = this.#assetData[this.#assets[i]];
      if (asset.file === "none") continue;

      // replaced by claude to use 16-bit
      if (asset.file2 !== undefined) {
        // mask: stays 8-bit, Nearest
        const loadedMap = await this.#loader.loadImage(asset.file);
        loadedMap.magFilter = THREE.NearestFilter;
        loadedMap.minFilter = THREE.NearestFilter;
        loadedMap.generateMipmaps = false;
        this.#mask[this.#assets[i]] = loadedMap;
        this.#heightMaps[this.#assets[i]] = await this.#loader.loadHeightMap(asset.file2);
      } else if (asset.shape === "sphere") {
        this.#heightMaps[this.#assets[i]] = await this.#loader.loadImage(asset.file);
      } else {
        this.#heightMaps[this.#assets[i]] = await this.#loader.loadHeightMap(asset.file);
      }
      // const loadedMap = await this.#loader.loadImage(asset.file);
      // if (asset.file2 !== undefined) {
      //   loadedMap.magFilter = THREE.NearestFilter;
      //   loadedMap.minFilter = THREE.NearestFilter;
      //   loadedMap.generateMipmaps = false;
      //   this.#mask[this.#assets[i]] = loadedMap;
      //   this.#heightMaps[this.#assets[i]] = await this.#loader.loadImage(asset.file2);
      // } else {
      //   this.#heightMaps[this.#assets[i]] = loadedMap;
      // }
    }
  }


  allGeoMeshConfig() {
    // Each geo/mesh has data assembled for use
    // RETURN to Geometries for creation
      // Assembled assest data is not saved in RenderData
    // Returns full set of data for all assets to be used at start of program
    // To be used outside of the class (not saved here, but can be compiled again)
    let data = [];
    for (let i = 0; i < this.#assets.length; i++)
      data.push(this.#geoMeshConfig(this.#assets[i]));

    return data;
  }

  #geoMeshConfig(assetName) {
    // Find specific assest information if 'assetName'
    // Returns full data for the creation of a specific asset
    if (this.#assetData[assetName].shape === "plane")
      return this.#configPlane(assetName);
    if (this.#assetData[assetName].shape === "sphere")
      return this.#configSphere(assetName);
  }

  #configPlane(assetName) {
    const asset = this.#assetData[assetName];

    return {
      name:  assetName,
      shape: asset.shape,
      geoData: {
        width:  asset.geoData.width,
        length: asset.geoData.length,
        wSegs:  asset.geoData.wSegs,
        lSegs:  asset.geoData.lSegs
      },
      xRotation:  Math.PI / -2.0,
      materials: [{
        uniforms: {
          ...this.#shared,
          isPlane:       { value: true },
          isSand:        { value: asset.isSand === true },
          isWall:        { value: asset.isWall === true },
          isSphere:      { value: false },
          baseHeight:    { value: BASEHEIGHT + asset.baseHeightAdd/HEIGHTSCALE },
          defaultColor:  { value: asset.defaultColor },
          opacity:       { value: asset.opacity },
          heightScale:   { value: HEIGHTSCALE },
          heightMap:     { value: this.#heightMaps[assetName] },
          hasHeightMap:  { value: this.#heightMaps[assetName] ? true : false },
          mask:          { value: this.#mask[assetName] },
          hasMask:       { value: this.#mask[assetName] ? true : false },
          planeSize:     { value: new THREE.Vector2(asset.geoData.width, asset.geoData.length) },
          texelSize:     { value: new THREE.Vector2((1.0 / asset.geoData.width), (1.0 / asset.geoData.length)) },
          bandLimits:    { value: new THREE.Vector3(asset.bandLim.x, asset.bandLim.y, asset.bandLim.z) }
        },
        vertexShader:   this.#vertexShader,
        fragmentShader: this.#fragmentShader,
        transparent:    asset.transparent,
        depthWrite:     asset.depthWrite ?? true,
        blending:       asset.blending ?? THREE.NormalBlending,
        side:           THREE.FrontSide
      }]
    };
  }

  #configSphere(assetName) {
    const asset = this.#assetData[assetName];
    // need to fix scaling for baseHeight (zigg)
    if (asset.isSphere === undefined)
      asset.isSphere = false;
    this.#heightMaps[assetName].colorSpace = THREE.SRGBColorSpace;
    return {
      name:  assetName,
      shape: asset.shape,
      geoData: {
        radius: asset.geoData.radius,
        wSegs:  asset.geoData.wSegs,
        hSegs:  asset.geoData.hSegs
      },
      xRotation:  1.0,
      // xRotation:  Math.PI / -2.0,
      materials: [{
        uniforms: {
          ...this.#shared,
          isSand:       { value: false },
          isWall:       { value: false },
          isSphere:     { value: asset.isSphere },
          heightScale:  { value: HEIGHTSCALE },
          heightMap:    { value: null },
          textureMap:   { value: this.#heightMaps[assetName] },
          mask:         { value: null },
          hasHeightMap: { value: false },
          hasMask:      { value: false },
          baseHeight:   { value: BASEHEIGHT + asset.baseHeightAdd/1.0},
          // baseHeight:   { value: BASEHEIGHT + asset.baseHeightAdd/HEIGHTSCALE },
          defaultColor: { value: asset.defaultColor },
          opacity:      { value: asset.opacity },
          bandLimits:   { value: new THREE.Vector3(asset.bandLim.x, asset.bandLim.y, asset.bandLim.z) }
        },
        vertexShader:   this.#vertexShader,
        fragmentShader: this.#fragmentShader,
        transparent:    asset.transparent,
        depthWrite:     asset.depthWrite ?? true,
        side:           THREE.FrontSide
      }]
    };
  }
}

