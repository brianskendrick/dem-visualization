import * as THREE from 'three';
import { OrbitControls       } from 'three/addons/controls/OrbitControls.js';
import { ImprovedNoise       } from 'three/addons/math/ImprovedNoise.js';
import { VertexNormalsHelper } from 'three/addons/helpers/VertexNormalsHelper.js';
import { grid,
         toggle,
         setCheckmark,
         resetCamera         } from './events.js';
import { RenderData          } from './renderData.js';
import { Geometries          } from './geo.js';



// ENTRY POINT
async function run() {
  // Starting point
    // Asset list: buzauCounty, comunes, comuneWalls, sphere
    // Test assets: ziggurat, tower, sandPlane
  const assets = ["buzauCounty", "comunes", "comuneWalls", "sphere"];
  const world  = await WorldSetup.create(assets);
}


// Class is based off youtuber SimonDev - has been heavily altered
// video link: https://www.youtube.com/watch?v=PPwR7h5SnOE
class WorldSetup {
  // ===== ThreeJS ======
  #renderer;         // WebGL renderer
  #camera;           // Standard Three JS
  #originCam;        // Anchor point of OrbitControls
  #timer;            // For animation/uniforms
  #controls;         // orbit controls
  #grid;             // Helper
  #sunArrow;         // Helper
  #scene;            // Main scene
  // ===== ClassOnly =====
  #res;              // Multipler for window WxH - lowers window size
  #assets;           // list of asset names
  #speed      = 1.0;  // Speed for time
  #phase      = 0.0;  // For angle
  #isPaused = false; // Stops time from updating
  // ======= Other =======
  #time;             // Total time of #timer
  #sunDir;           // Direction of directional light (sun)
  #sunOn;            // Button toggle on webpage
  #ambienceOn;       // "
  #borderOn;         // "
  #heightOn;         // "
  #renderData;       // RenderData class - All code/geo/mesh data
  #meshData;         // Data for all geo/material/mesh
  #homePosition;     // Start/reset position of camera
  #meshBuilder;      // Geometries class - returns completed mesh
  #spherePos;        // All sphere positions (currently 1)
  #sphereRad;        // Based on renderData values
  #sphereCount = 0;  // Max of 1 (currently)
  #meshes      = []; // All meshes
  #shared      = {}; // Shared uniforms (all meshes contain this)
  #comuneOn    = new THREE.Vector4(1.0,1.0,1.0,1.0); // Button toggle on webpage

  constructor(assets) {
    // Sets assets (names of assets)
    this.#assets = assets;
    this.#init();
  }


  static async create(assets) {
    // Creates WorldSetup and loads required files before running
    const world = new WorldSetup(assets);
    await world.#load();
    world.#RAF();
    return world;
  }


  async #load() {
    // Loads all necessary files used by each asset

    this.#renderData  = new RenderData(this.#assets, this.#shared);
    await this.#renderData.loadFiles();
    this.#meshData    = this.#renderData.allGeoMeshConfig();
    this.#meshBuilder = new Geometries();

    for (let i = 0; i < this.#meshData.length; i++) {
      if (this.#meshData[i].shape === "sphere") {
        const newMesh = this.#meshBuilder.createMesh(this.#meshData[i]);
        this.#spherePos = newMesh.position;
        this.#shared.sphereRad.value = this.#meshData[i].geoData.radius;
        this.#sphereCount = 1.0;
        this.#meshes.push(newMesh);
      } else {
        this.#meshes.push(this.#meshBuilder.createMesh(this.#meshData[i]));
      }
    }

    // Sets sphere information to class attributes
    for (const m of this.#meshes) {
      if (m.geometry instanceof THREE.SphereGeometry) {
        this.#spherePos.copy(m.position);
        this.#shared.sphereRad.value = m.geometry.parameters.radius;
      }
    }

    this.#addMeshesToScene();
  }


  #init() {
    // ======================= Renderer =======================
    this.#res = 0.25;
    this.#renderer = new THREE.WebGLRenderer({antialias: true});
    this.#renderer.setPixelRatio(window.devicePixelRatio * this.#res);
    this.#renderer.setSize(window.innerWidth - 300.0, window.innerHeight - 300.0);
    this.#originCam = new THREE.Vector3(0.0, 0.0, 0.0);

    document.body.appendChild(this.#renderer.domElement);


    // ======================= Camera =======================

    const fov = 70;
    const aspect = 1; // const aspect = window.innerWidth / window.innerHeight;
    const near = 1;
    const far = 10000.0;

    this.#camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
    this.#camera.position.set(643, 497, 117);
    this.#homePosition = this.#camera.position.clone();


    // ======================= Document buttons =======================

    document.getElementById('reset').addEventListener('click', () => {
      resetCamera(this.#camera, this.#homePosition);
    });

    document.getElementById('sunToggle').addEventListener('click', () => {
      this.#shared.sunOn.value = toggle(this.#shared.sunOn.value);
    });

    document.getElementById('ambienceToggle').addEventListener('click', () => {
      this.#shared.ambienceOn.value = toggle(this.#shared.ambienceOn.value);
    });

    document.getElementById('borderToggle').addEventListener('click', () => {
      this.#shared.borderOn.value = toggle(this.#shared.borderOn.value);
    });

    document.getElementById('heightToggle').addEventListener('click', () => {
      this.#shared.heightOn.value = toggle(this.#shared.heightOn.value);
    });

    document.getElementById('arrowHelper').addEventListener('click', () => {
      this.#sunArrow.parent === this.#scene ? this.#scene.remove(this.#sunArrow) : this.#scene.add(this.#sunArrow);
    });

    document.getElementById('gridHelper').addEventListener('click', () => {
      this.#grid.parent === this.#scene ? this.#scene.remove(this.#grid) : this.#scene.add(this.#grid);
    });

    document.getElementById('increaseSpeed').addEventListener('click', () => {
      if (this.#speed >= 4.0) {
        console.log("Max speed reached. Hyperdrive not operable.");
        return;
      }
      this.#isPaused = false;
      this.#speed += .5;
      console.log(`${this.#speed*100.0} MGLT.`);
    });

    document.getElementById('decreaseSpeed').addEventListener('click', () => {
      this.#speed -= 0.5;
      if (this.#speed <= 0.0) {
        this.#speed = 0.0;
        this.#isPaused = true;
        console.log("Paused.");
        return;
      }
      console.log(`${this.#speed*100.0} MGLT.`);
    });

    document.getElementById('increaseRes').addEventListener('click', () => {
      if (this.#res >= 1.0) {
        console.log("Max resolution reached. Sorry no supersampling.");
        return;
      }
      this.#isPaused = false;
      this.#res += .25;
      this.#renderer.setPixelRatio(window.devicePixelRatio * this.#res);
      console.log(`At ${this.#res} resolution scale.`);
    });

    document.getElementById('decreaseRes').addEventListener('click', () => {
      if (this.#res <= 0.25) {
        console.log("Min resolution reached. Potato.");
        return;
      }
      this.#res -= 0.25;
      this.#renderer.setPixelRatio(window.devicePixelRatio * this.#res);
      console.log(`At ${this.#res} resolution scale.`);
    });

    document.querySelectorAll('.checkbox-row input[type="checkbox"]').forEach(checkbox => {
      checkbox.addEventListener('change', () => {
        const checkedValues = Array.from(
          document.querySelectorAll('.checkbox-row input[type="checkbox"]:checked')
        ).map(cb => cb.id);

        this.#shared.comuneOn.value = setCheckmark(checkedValues);
      });
    });



    // ======================= Scene =======================

    this.#scene      = new THREE.Scene();
    this.#sunDir     = new THREE.Vector3(-0.5, 0.25, -0.3).normalize();
    this.#sunOn      = true;
    this.#ambienceOn = true;
    this.#borderOn   = false;
    this.#heightOn   = true;
    this.#sunArrow   = this.#sunDirArrow(this.#sunDir, new THREE.Vector3(0, 0, 0));
    this.#grid       = grid(this.#scene);
    this.#createTimer();
    this.#setShared();

    // this.#scene.add(this.#sunArrow); // toggle
    // this.#scene.add(this.#grid); // toggle
    this.#startOrbitControls(this.#originCam);
    this.#addSkyBox("none");    // day, night, none


    // =============== Window Auto-adjust ===============

    window.addEventListener('resize', () => {
      this.#onWindowResize();
    }, false);
  }


  #addMeshesToScene() {
    // Adds all scenes in #meshes to the scene

    for (let i = 0; i < this.#meshes.length; i++)
      this.#scene.add(this.#meshes[i]);
  }

  #onWindowResize() {
    // window automatic resizing - in #init()-> == Scene ==

    this.#camera.aspect = window.innerWidth / window.innerHeight;
    this.#camera.updateProjectionMatrix();
    this.#renderer.setSize(window.innerWidth - 300.0, window.innerHeight - 300.0);
  }

  #startOrbitControls(camOrigin) {
    // Camera rotation/zoom with mouse

    this.#controls = new OrbitControls(
      this.#camera, this.#renderer.domElement);
    this.#controls.target.set(camOrigin.x, camOrigin.y, camOrigin.z);
  }

  #sunDirArrow(sunDir, origin) {
    // ChatGPT -> points to the sunDir direction

    const sunRay = new THREE.ArrowHelper(
      sunDir,  // Direction
      origin,  // Origin
      250,     // Length
      0xff0000 // Yellow
    );

    return sunRay;
  }


  #addSkyBox(option) {
    // Adds a skybox
      // Options: none, day, night

    if (option === "none") return;

    const loader = new THREE.CubeTextureLoader();
    let texture;

    if (option === "day") {
      texture = loader.load([
        './textures/skyboxes/halo_day/halo_sky2rt.jpg',
        './textures/skyboxes/halo_day/halo_sky2lf.jpg',
        './textures/skyboxes/halo_day/halo_sky2up.jpg',
        './textures/skyboxes/halo_day/halo_sky2dn.jpg',
        './textures/skyboxes/halo_day/halo_sky2bk.jpg',
        './textures/skyboxes/halo_day/halo_sky2ft.jpg'
      ]);
    } else if (option === "night") {
      texture = loader.load([
        './textures/skyboxes/halo_night/halosky1rt.jpg',
        './textures/skyboxes/halo_night/halo_sky1lf.jpg',
        './textures/skyboxes/halo_night/halo_sky1up.jpg',
        './textures/skyboxes/halo_night/halo_sky1dn.jpg',
        './textures/skyboxes/halo_night/halosky1bk.jpg',
        './textures/skyboxes/halo_night/halo_sky1ft.jpg'
      ]);
    }
    this.#scene.background = texture;
  }


  #createTimer() {
    // For animation
    //    Timer use based of Three js docs and
    //    prisoner849  @ https://discourse.threejs.org/t/clock-timer-r183/90704/3

    this.#timer = new THREE.Timer();
    this.#timer.connect(document);
    this.#time = 0;
  }

  #setShared() {
    // Uniforms applied to ALL #meshes
      // Includes button toggle uniforms

    this.#shared = {
      sunColor:    { value: new THREE.Color(0xFFF6E0) },
      sunDir:      { value: this.#sunDir},
      sunOn:       { value: this.#sunOn },
      ambienceOn:  { value: this.#ambienceOn },
      borderOn:    { value: this.#borderOn },
      heightOn:    { value: this.#heightOn },
      comuneOn:    { value: this.#comuneOn },
      time:        { value: this.#time },
      // meshes:      { value: this.#meshes },
      sphereCount: { value: this.#sphereCount },
      spherePos:   { value: new THREE.Vector3(0,0,0) },
      sphereRad:   { value: 0.0 }
    }
  };

  // #createClouds(mesh, max) {
  //   // Creates a string of spheres of decreasing radius (worm like)
  //       // Too resource-intensive to be useable
  //     this.#shared.sphereRad.value = mesh.geoData.radius;
  //     for (let j = 0; j < max; j++) {
  //       const newMesh = this.#meshBuilder.createMesh(mesh);
  //       this.#meshes.push(newMesh);
  //     }
  // }

  #RAF() {
    requestAnimationFrame(() => {
      // Keeps a timer and updates uniform values

      this.#controls.update();

      this.#timer.update();
      let dt = this.#timer.getDelta();
      if (!this.#isPaused) {
        this.#time += dt;
        this.#phase += dt * this.#speed;
      }

      const angle = this.#phase * 0.1;

      // sun movement
      this.#sunDir = new THREE.Vector3(Math.cos(angle), 0.5, Math.sin(angle)).normalize();
      this.#shared.sunDir.value = this.#sunDir;
      this.#shared.time.value = this.#time;
      this.#sunArrow.setDirection(this.#shared.sunDir.value);

      // Deathstar movement - By CLAUDE/altered
      const loopSpeed = 0.5;
      const t = this.#phase * loopSpeed;
      const cx = 0, cy = 0, cz = 0;

      const R      = 300;
      const wobble =  42;
      const r      = R + wobble * Math.sin(2.3 * t);

      const x = cx + r * Math.cos(t);
      const z = cz + r * Math.sin(t);

      const bob = 4;
      const y   = cy + bob * Math.sin(1.2 * t) + 160.0;

      this.#spherePos.set(x, y, -z);
      this.#shared.spherePos.value.set(x, y, -z);

      this.#renderer.render(this.#scene, this.#camera);
      this.#RAF();
    });
  }
}


// Program intialization
run();

