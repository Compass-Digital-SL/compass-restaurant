// Entry for the three.js subset used by script.js. Rebuild with:
// esbuild tools/three-entry.mjs --bundle --format=esm --minify --outfile=assets/vendor/three.subset.min.js
export {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D, Color, Vector2, Vector3,
  LatheGeometry, CapsuleGeometry, SphereGeometry, BoxGeometry, CircleGeometry, PlaneGeometry, IcosahedronGeometry,
  ExtrudeGeometry, TubeGeometry, Shape, CatmullRomCurve3, MeshStandardMaterial, MeshPhysicalMaterial, ShadowMaterial,
  HemisphereLight, DirectionalLight, PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace, PCFSoftShadowMap,
  DoubleSide, MathUtils, CanvasTexture, RepeatWrapping
} from 'three';
export { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
