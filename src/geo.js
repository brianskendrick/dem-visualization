import * as THREE from 'three';

export class Geometries {
  // Not meant to hold data. Just take info and output the final meshes.
  #count = 0;
  #prevRad = 0;
  #xCenter = 0;
  #zCenter = 0;


  createMesh(data) {
    let geometry;
    if (data.shape === "plane") {
      geometry = this.#plane(data);
    } else if (data.shape === "sphere") {
      geometry = this.#sphere(data);
    } else {
      console.log("Geometries.createMesh(): data.shape error.");
    }

    const materials = this.#createMaterial(data);
    const mesh = this.#createMesh(data, geometry, materials);

    return mesh;
  }

  #plane(data) {
    // based on Professor Castleton's ourPlane() with adjustments from ChatGPT to allow rectangles,
    const params = data.geoData;
    const plane = new THREE.PlaneGeometry(params.width, params.length, params.wSegs, params.lSegs);
    return plane;
  }

  // #cubeGeometry(data) {
  //   const params = data.geoData;
  //   const cube = new THREE.BoxGeometry(params.width, params.length, params.wSegs, params.lSegs);
  //   return cube;
  // }

  #sphere(data) {
    const params = data.geoData;
    // let radius;

    // if (this.#count === 0) {
    //   radius = params.radius;
    //   this.#prevRad = 0;
    // } else {
    //   radius = this.#prevRad * .65;
    // }
    // this.#prevRad = radius;

    const sphere = new THREE.SphereGeometry(params.radius, params.wSegs, params.hSegs);
    return sphere;
  }

  #createMaterial(data) {
    return new THREE.ShaderMaterial(data.materials[0]);
  }

  #createMesh(data, geometry, materials) {
    const mesh = new THREE.Mesh(geometry, materials);

    if (data.shape === "sphere") {
      mesh.position.set(0, 60, 0);
    }
      // const radius = data.geoData.radius;
      // const x = this.#xCenter;
      // const y = 0;
      // const z = this.#zCenter;
      // this.#count++;

      // if (this.#count >= 7) {
      //   const min = 0;
      //   const max = 1.0; // 1194 / 3 one map dimension
      //   this.#count = 0;
      //   this.#xCenter = this.#setSign() * (Math.random() * (max - min + 1) + min);
      //   this.#zCenter = this.#setSign() * (Math.random() * (max - min + 1) + min);
      //   // this.#prevRad = 0;
      // }
      // const center = new THREE.Vector3(x, y, z);

      // mesh.position.copy(center);
      // this.#xCenter += this.#prevRad * 0.5;

    // // Use a wireframe
    // if (data.shape == "sphere") {
    //   const wireframeGeom = new THREE.WireframeGeometry(mesh.geometry);
    //   const lineMat = new THREE.LineBasicMaterial({
    //       color: 0x00ff00, // Grid color
    //       linewidth: 1     // Note: linewidth > 1 usually not supported by WebGL implementations
    //   });
    //    const gridFrame = new THREE.LineSegments(wireframeGeom, lineMat);
    //    mesh.add(gridFrame);
    //  }

    mesh.rotateX(data.xRotation);
    return mesh;
  }

  #setSign() {
    // sets sign if multipled by return value
    return Math.random() < 0.5 ? -1.0 : 1.0;
  }

}

  //   if (data.shape === "sphere") {
  //     let rX = Math.random();
  //     let rY = Math.random();// * (0.15 - 0 + 1)) + 0;
  //     let rZ = Math.random();

  //     // let rX = Math.floor(Math.random() * (2 - 0 + 1)) + 0;

  //     if (this.#count >= 30) this.#count = 0;
  //     if (this.#count === 0) {
  //       this.#generalX = this.#setSign()*Math.floor(Math.random() * 1194/2 - 5 + 1) + 5; // x,z position on map
  //       this.#generalZ = this.#setSign()*Math.floor(Math.random() * 1303/2 - 5 + 1) + 5; // x,z position on map
  //     }

  //     rY += data.materials[0].uniforms.baseHeight.value;
  //     const center = new THREE.Vector3(this.#generalX+0.7*rX*this.#setSign(), 0.25*rY+this.#setSign(), this.#generalZ+0.4*rZ*this.#setSign());
  //     mesh.position.copy(center);
  //     this.#count++;
  //   }

