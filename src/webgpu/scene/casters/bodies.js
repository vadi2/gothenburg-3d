// People and riders for the rays: a few figures of boxes in the postures that count, one of them per person where the drawn one stands (features/people-body.js
// poses the built ones in a shader, people/scanned.js skins the scanned ones), and boxes round the bones of skinned meshes (the player's rider).
// Corners: bit 0 x, bit 1 y, bit 2 z. All triangles face outward: the rays count on that (flag 8).
const BOX = [0, 3, 1, 0, 2, 3, 4, 7, 6, 4, 5, 7, 0, 5, 4, 0, 1, 5, 2, 7, 3, 2, 6, 7, 0, 6, 2, 0, 4, 6, 1, 7, 5, 1, 3, 7];

// Joints of each posture, m, facing +z: hip, neck, knees, feet, elbows, hands (left is +x).
const stride = (phase) => {
  const leg = (a) => { const s = Math.sin(a) * 0.32, lift = Math.max(0, Math.cos(a)) * 0.1; return { knee: [0, 0.5 + lift * 0.5, s * 0.55 + lift * 0.6], foot: [0, 0.06 + lift, s] }; };
  const arm = (a) => ({ elbow: [0, 1.13, -Math.sin(a) * 0.11], hand: [0, 0.87, -Math.sin(a) * 0.23] });
  return { hip: [0, 0.92, 0], neck: [0, 1.48, 0.03], legs: [leg(phase), leg(phase + Math.PI)], arms: [arm(phase), arm(phase + Math.PI)] };
};
const both = (hip, neck, knee, foot, elbow, hand) => ({ hip, neck, legs: [{ knee, foot }, { knee, foot }], arms: [{ elbow, hand }, { elbow, hand }] });
export const POSES = {
  stand: both([0, 0.92, 0], [0, 1.49, 0], [0, 0.49, 0], [0, 0.06, 0], [0, 1.12, 0], [0, 0.84, 0.02]),
  walk0: stride(0), walk1: stride(Math.PI / 2), walk2: stride(Math.PI), walk3: stride(-Math.PI / 2),
  chair: both([0, 0.58, -0.04], [0, 1.13, -0.1], [0, 0.5, 0.38], [0, 0.06, 0.42], [0, 0.8, -0.03], [0, 0.66, 0.24]),
  ground: both([0, 0.13, -0.05], [0, 0.66, -0.2], [0, 0.46, 0.26], [0, 0.06, 0.55], [0, 0.36, -0.14], [0, 0.3, 0.12]),
  ride: both([0, 1.0, -0.2], [0, 1.46, 0.02], [0, 0.72, 0.14], [0, 0.29, 0.0], [0, 1.2, 0.08], [0, 1.1, 0.24]),
};

export function createBodies(THREE, word) {
  const A = new THREE.Vector3(), B = new THREE.Vector3(), along = new THREE.Vector3(), side = new THREE.Vector3(), front = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  function limb(positions, colours, a, b, wide, deep, colour) {
    A.fromArray(a); B.fromArray(b); along.subVectors(B, A).normalize();
    front.crossVectors(X, along).normalize(); side.crossVectors(along, front);
    for (const c of BOX) {
      const end = c & 2 ? B : A, s = (c & 1 ? 0.5 : -0.5) * wide, f = (c & 4 ? 0.5 : -0.5) * deep;
      positions.push(end.x + side.x * s + front.x * f, end.y + side.y * s + front.y * f, end.z + side.z * s + front.z * f);
    }
    for (let i = 0; i < 12; i++) colours.push(colour);
  }
  // The tint of the instance is the top's colour: what else a person wears is a shade of it.
  const top = word(1, 1, 1), legs = word(0.22, 0.22, 0.25), head = word(0.9, 0.7, 0.6);
  function figure(pose) {
    const positions = [], colours = [], { hip, neck } = pose, at = (p, x, y = p[1], z = p[2]) => [p[0] + x, y, z];
    limb(positions, colours, hip, neck, 0.34, 0.2, top);
    limb(positions, colours, at(neck, 0, neck[1] + 0.03), at(neck, 0, neck[1] + 0.27, neck[2] + 0.02), 0.17, 0.2, head);
    pose.legs.forEach(({ knee, foot }, k) => {
      const x = k ? -0.09 : 0.09;
      limb(positions, colours, at(hip, x), at(knee, x), 0.14, 0.15, legs); limb(positions, colours, at(knee, x), at(foot, x), 0.11, 0.12, legs);
      limb(positions, colours, at(foot, x, foot[1], foot[2] - 0.08), at(foot, x, foot[1] - 0.02, foot[2] + 0.17), 0.1, 0.08, legs);
    });
    pose.arms.forEach(({ elbow, hand }, k) => {
      const x = k ? -0.22 : 0.22;
      limb(positions, colours, at(neck, x * 0.95, neck[1] - 0.07), at(elbow, x), 0.09, 0.1, top); limb(positions, colours, at(elbow, x), at(hand, x), 0.07, 0.08, top);
    });
    return { positions: new Float32Array(positions), colours: new Uint32Array(colours) };
  }
  const protos = Object.fromEntries(Object.entries(POSES).map(([name, pose]) => [name, { key: `body.${name}`, tris: 144, build: () => figure(pose) }]));

  /** A box round what each bone of a skinned mesh mostly carries, in the pose it was bound in; moved by move() into the city. */
  function skinned(mesh) {
    const g = mesh.geometry, p = g.attributes.position, joint = g.attributes.skinIndex, weight = g.attributes.skinWeight, boxes = new Map(), v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      let best = 0, bone = 0;
      for (let k = 0; k < 4; k++) { const w = weight.getComponent(i, k); if (w > best) { best = w; bone = joint.getComponent(i, k); } }
      let box = boxes.get(bone); if (!box) boxes.set(bone, box = new THREE.Box3());
      box.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(mesh.bindMatrix));
    }
    const list = [...boxes].filter(([, b]) => !b.isEmpty()).slice(0, 42); // 42 boxes: what rays.updateMesh takes without being asked
    const positions = new Float32Array(list.length * 24 * 3), index = new Uint32Array(list.length * 36), all = new THREE.Matrix4(), to = new THREE.Matrix4();
    list.forEach((_, i) => BOX.forEach((c, k) => { index[36 * i + k] = 8 * i + c; }));
    const corners = new Float32Array(list.length * 24);
    function move() {
      mesh.skeleton.update();
      all.multiplyMatrices(mesh.matrixWorld, mesh.bindMatrixInverse);
      list.forEach(([bone, box], i) => {
        to.fromArray(mesh.skeleton.boneMatrices, 16 * bone).premultiply(all);
        const mid = (a) => (box.min[a] + box.max[a]) / 2, half = (a) => (box.max[a] - box.min[a]) * 0.43; // rounder than its box
        for (let c = 0; c < 8; c++) v.set(mid('x') + (c & 1 ? half('x') : -half('x')), mid('y') + (c & 2 ? half('y') : -half('y')), mid('z') + (c & 4 ? half('z') : -half('z'))).applyMatrix4(to).toArray(corners, 24 * i + 3 * c);
      });
      return corners;
    }
    return { index, move, tris: list.length * 12 };
  }

  return { protos, skinned };
}
