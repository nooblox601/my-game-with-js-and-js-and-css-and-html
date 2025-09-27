// --- Setup básico ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // céu azul
const camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// --- Luz ---
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(10, 20, 10);
scene.add(light);
const ambient = new THREE.AmbientLight(0x404040);
scene.add(ambient);

// --- Chão ---
const groundGeo = new THREE.PlaneGeometry(200, 200);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x228B22 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// --- Jogador ---
const controls = new THREE.PointerLockControls(camera, document.body);
document.body.addEventListener('click', () => controls.lock());

camera.position.y = 2;

// --- Movimento simples ---
const move = { forward: false, backward: false, left: false, right: false };
document.addEventListener('keydown', (e) => {
    if(e.key === 'w') move.forward = true;
    if(e.key === 's') move.backward = true;
    if(e.key === 'a') move.left = true;
    if(e.key === 'd') move.right = true;
});
document.addEventListener('keyup', (e) => {
    if(e.key === 'w') move.forward = false;
    if(e.key === 's') move.backward = false;
    if(e.key === 'a') move.left = false;
    if(e.key === 'd') move.right = false;
});

// --- Árvores ---
const trees = [];
function spawnTree(x, z){
    const treeGeo = new THREE.CylinderGeometry(0.5, 0.5, 5);
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(treeGeo, treeMat);

    const leavesGeo = new THREE.ConeGeometry(2, 4, 8);
    const leavesMat = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
    const leaves = new THREE.Mesh(leavesGeo, leavesMat);
    leaves.position.y = 4.5;

    const tree = new THREE.Group();
    trunk.position.y = 2.5;
    tree.add(trunk);
    tree.add(leaves);

    tree.position.set(x, 0, z);
    scene.add(tree);
    trees.push(tree);
}

// Spawn algumas árvores aleatórias
for(let i=0;i<20;i++){
    spawnTree((Math.random()-0.5)*50, (Math.random()-0.5)*50);
}

// --- Sistema de coleta ---
let woodCount = 0;
document.addEventListener('click', () => {
    const playerPos = controls.getObject().position;
    trees.forEach((tree, i) => {
        if(playerPos.distanceTo(tree.position) < 3){
            scene.remove(tree);
            trees.splice(i,1);
            woodCount++;
            document.getElementById('woodCount').innerText = woodCount;
        }
    });
});

// --- Loop ---
function animate(){
    requestAnimationFrame(animate);

    const speed = 0.1;
    const dir = new THREE.Vector3();
    if(move.forward) dir.z -= speed;
    if(move.backward) dir.z += speed;
    if(move.left) dir.x -= speed;
    if(move.right) dir.x += speed;

    controls.moveRight(dir.x);
    controls.moveForward(dir.z);

    renderer.render(scene, camera);
}
animate();

// --- Resize ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth/window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

