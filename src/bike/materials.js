// Materials of the player's bike and rider, by name. Colour comes from the vertices. Several names share one material
// here to save draw calls; the models keep the names apart, so each can get its own once there is something to reflect.
import * as THREE from 'three';

export function bikeMaterials() {
  const matte = new THREE.MeshLambertMaterial({ vertexColors: true, name: 'matte' });
  const satin = new THREE.MeshPhongMaterial({ vertexColors: true, name: 'satin', specular: '#26231f', shininess: 22 });
  const shiny = new THREE.MeshPhongMaterial({ vertexColors: true, name: 'shiny', specular: '#a8a8a8', shininess: 60 });
  return {
    cloth: matte, rubber: matte, wicker: matte, black: matte, skin: matte,
    leather: satin, hair: satin, reflex: satin,
    paint: shiny, gloss: shiny, chrome: shiny, metal: shiny, lens: shiny, eye: shiny,
  };
}
