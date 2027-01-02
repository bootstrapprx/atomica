import {
  Color,
  CylinderGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3,
} from 'three';

// Atom impostors: one instanced billboard quad per atom; the fragment
// shader shades an analytic sphere. One draw call for every atom in the
// scene, independent of atom count — the phase-2 renderer core.
const vertexShader = /* glsl */ `
attribute vec3 iCenter;
attribute float iRadius;
attribute vec3 iColor;
varying vec2 vUv;
varying vec3 vColor;
varying float vRadius;
void main() {
  vUv = position.xy * 2.0;
  vColor = iColor;
  vRadius = iRadius;
  vec4 center = modelViewMatrix * vec4(iCenter, 1.0);
  center.xy += position.xy * 2.0 * iRadius;
  gl_Position = projectionMatrix * center;
}`;
const fragmentShader = /* glsl */ `
precision highp float;
varying vec2 vUv;
varying vec3 vColor;
varying float vRadius;
void main() {
  float r2 = dot(vUv, vUv);
  if (r2 > 1.0) discard;
  vec3 normal = vec3(vUv, sqrt(1.0 - r2));
  vec3 light = normalize(vec3(-0.45, 0.65, 0.8));
  float diffuse = max(dot(normal, light), 0.0);
  float specular = pow(max(dot(reflect(-light, normal), vec3(0.0, 0.0, 1.0)), 0.0), 42.0);
  vec3 color = vColor * (0.32 + 0.78 * diffuse) + specular * 0.35;
  gl_FragColor = vec4(color, 1.0);
}`;

export function atomImpostors(atoms) {
  const quad = new PlaneGeometry(1, 1);
  const geometry = new InstancedBufferGeometry();
  geometry.index = quad.index;
  geometry.attributes.position = quad.attributes.position;
  geometry.attributes.uv = quad.attributes.uv;
  const centers = new Float32Array(atoms.length * 3);
  const radii = new Float32Array(atoms.length);
  const colors = new Float32Array(atoms.length * 3);
  const color = new Color();
  atoms.forEach((atom, i) => {
    centers.set(atom.position, i * 3);
    radii[i] = atom.radius;
    color.set(atom.color);
    colors.set([color.r, color.g, color.b], i * 3);
  });
  geometry.setAttribute('iCenter', new InstancedBufferAttribute(centers, 3));
  geometry.setAttribute('iRadius', new InstancedBufferAttribute(radii, 1));
  geometry.setAttribute('iColor', new InstancedBufferAttribute(colors, 3));
  geometry.instanceCount = atoms.length;
  const material = new ShaderMaterial({ vertexShader, fragmentShader });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  return mesh;
}

// Bonds: one instanced cylinder per bond, oriented between atom centers.
export function bondInstances(atoms, bonds, radius = 0.09) {
  const geometry = new CylinderGeometry(radius, radius, 1, 10, 1, true);
  const material = new ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vNormal;
      void main() {
        float diffuse = max(dot(normalize(vNormal), normalize(vec3(-0.45, 0.65, 0.8))), 0.0);
        gl_FragColor = vec4(vec3(0.62) * (0.35 + 0.75 * diffuse), 1.0);
      }`,
  });
  const mesh = new InstancedMesh(geometry, material, bonds.length);
  const up = new Vector3(0, 1, 0);
  const matrix = new Matrix4();
  const quaternion = new Quaternion();
  const midpoint = new Vector3();
  const direction = new Vector3();
  const scale = new Vector3();
  bonds.forEach(([a, b], i) => {
    const start = new Vector3(...atoms[a].position);
    const end = new Vector3(...atoms[b].position);
    direction.subVectors(end, start);
    const length = direction.length();
    quaternion.setFromUnitVectors(up, direction.clone().normalize());
    midpoint.addVectors(start, end).multiplyScalar(0.5);
    scale.set(1, length, 1);
    matrix.compose(midpoint, quaternion, scale);
    mesh.setMatrixAt(i, matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.frustumCulled = false;
  return mesh;
}

export function moleculeGroup(atoms, bonds) {
  const group = new Group();
  group.add(bondInstances(atoms, bonds));
  group.add(atomImpostors(atoms));
  return group;
}
