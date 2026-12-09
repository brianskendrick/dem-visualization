import * as THREE from 'three';
import { decode } from 'fast-png';

export class Loader {
  async loadShader(path) {
    const response = await fetch(path);
    if (!response.ok)
      throw new Error(`Failed to load ${path}: ${response.status}`);
    return response.text();
  }

  async loadImage(path) {
    const loader = new THREE.TextureLoader();
    try {
      return await loader.loadAsync(path);
    } catch (error) {
      throw new Error(`Heightmap failed to load: ${path}`);
    }
  }

  async loadHeightMap(path) {
    // Provided by Claude to update quality to 16-bit
    const response = await fetch(path);
    if (!response.ok)
      throw new Error(`Heightmap failed to load: ${path}: ${response.status}`);

    // fast-png keeps 16-bit values (and handles PNG's big-endian bytes)
    const png      = decode(await response.arrayBuffer());
    const width    = png.width;
    const height   = png.height;
    const channels = png.channels;                        // 1 for grayscale
    const maxValue = (png.depth === 16) ? 65535 : 255;    // works for 8-bit maps too
    const data     = new Float32Array(width * height);

    for (let y = 0; y < height; y++) {
      const srcRow = y * width;
      const dstRow = (height - 1 - y) * width;            // flip rows (TextureLoader's flipY)
      for (let x = 0; x < width; x++) {
        data[dstRow + x] = png.data[(srcRow + x) * channels] / maxValue;  // 0–1, same as before
      }
    }

    const texture = new THREE.DataTexture(data, width, height, THREE.RedFormat, THREE.FloatType);
    texture.magFilter   = THREE.LinearFilter;   // DataTexture defaults to Nearest
    texture.minFilter   = THREE.LinearFilter;
    texture.needsUpdate = true;                 // upload the data to the GPU

    return texture;
  }
}

  // async load() {
  //   this.#vertexShader   = await this.#loadShader(this.#files[0]);
  //   this.#fragmentShader = await this.#loadShader(this.#files[1]);
  //   for (let i = 0; i < this.#assets.length; i++) {
  //     const assetName = this.#assets[i].name;
  //     this.#heightMap[i] = await this.#loadImage(this.#assets[i].file);
  //     console.log(`DEBUGGING: ${this.#heightMap[i]}`);
  //   }
  // }
