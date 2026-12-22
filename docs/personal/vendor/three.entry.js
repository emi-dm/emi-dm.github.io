// Source of three.min.js: only the three.js classes that mascot.js uses.
// To rebuild after editing this list, run in a temporary folder:
//   npm install three@0.188.0 esbuild
//   npx esbuild <path to this file> --bundle --minify --format=esm --legal-comments=inline --outfile=<path to three.min.js>
// (set NODE_PATH=./node_modules so that esbuild finds three)
export {
    CylinderGeometry,
    DirectionalLight,
    Group,
    HemisphereLight,
    Mesh,
    MeshStandardMaterial,
    PerspectiveCamera,
    Scene,
    SphereGeometry,
    TorusGeometry,
    WebGLRenderer,
} from 'three';
export { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
