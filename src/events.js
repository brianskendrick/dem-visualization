/*
  Class for Directional WASD inputs.
  Parameter of camera from WorldSetup.

  UPDATE, start basici example box. work on box first.
  Add movement later
*/


import * as THREE from 'three';
//import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


export function grid(scene) {
  const size = 1400;
  const divisions = 40;
  const color1 = 0xCCFF00;
  const color2 = 0x0055FF;

  const gridHelper = new THREE.GridHelper(size, divisions, color1, color2);
  return gridHelper;
}

// --- Recenter Camera ---
//   from Google Gemini
  //  If center of camera is not 0,0,0 then Orbit Controls are off
export function resetCamera(camera, homePosition) {
  const boxCenter = new THREE.Vector3(0, 0, 0);
  camera.position.copy(homePosition);
  camera.lookAt(boxCenter);
}

export function toggle(val) {
  if (val === true)
    return false;
  return true;
}

export function setCheckmark(vals) {
  let newVals = new THREE.Vector4(0,0,0,0);

  if (vals.includes("beceni"))
    newVals.x = 1.0;
  else
    newVals.x = 0.0;

  if (vals.includes("amara"))
    newVals.y = 1.0;
  else
    newVals.y = 0.0;

  if (vals.includes("sarulesti"))
    newVals.z = 1.0;
  else
    newVals.z = 0.0;

  if (vals.includes("buzau"))
    newVals.w = 1.0;
  else
    newVals.w = 0.0;

  return newVals;
}

