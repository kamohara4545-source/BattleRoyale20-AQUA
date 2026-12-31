
import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 120, 280);

const camera = new THREE.PerspectiveCamera(
    70, innerWidth / innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x557755, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(50, 100, 40);
sun.castShadow = true;
scene.add(sun);

// 島
const ground = new THREE.Mesh(
    new THREE.CircleGeometry(85, 64),
    new THREE.MeshStandardMaterial({ color: 0x4c9148 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 4;
ground.receiveShadow = true;
scene.add(ground);

// 海
const water = new THREE.Mesh(
    new THREE.CircleGeometry(125, 64),
    new THREE.MeshStandardMaterial({ color: 0x287da5 })
);
water.rotation.x = -Math.PI / 2;
water.position.y = 2.8;
scene.add(water);

// 当たり判定
const buildingColliders = [];
const treeColliders = [];
const buildingRoofs = [];

function addWallCollider(cx, cz, width, depth) {
    buildingColliders.push({
        minX: cx - width / 2,
        maxX: cx + width / 2,
        minZ: cz - depth / 2,
        maxZ: cz + depth / 2
    });
}

// 建物
function makeBuilding(x, z, width, depth, height, color, warehouse = false) {
    const group = new THREE.Group();
    group.position.set(x, 4.1, z);
    scene.add(group);

    const wallMaterial = new THREE.MeshStandardMaterial({ color });
    const roofMaterial = new THREE.MeshStandardMaterial({
        color: warehouse ? 0x555d65 : 0x754a32
    });

    function part(w, h, d, px, py, pz, material) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            material
        );
        mesh.position.set(px, py, pz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        return mesh;
    }

    const t = 0.5;
    const doorWidth = width * 0.32;
    const sideWidth = (width - doorWidth) / 2;

    part(t, height, depth, -width / 2, height / 2, 0, wallMaterial);
    part(t, height, depth, width / 2, height / 2, 0, wallMaterial);

    part(sideWidth, height, t,
        -width / 2 + sideWidth / 2, height / 2, -depth / 2,
        wallMaterial);

    part(sideWidth, height, t,
        width / 2 - sideWidth / 2, height / 2, -depth / 2,
        wallMaterial);

    part(doorWidth, height * 0.18, t,
        0, height * 0.91, -depth / 2,
        wallMaterial);

    part(width, height, t, 0, height / 2, depth / 2, wallMaterial);

    part(width, 0.3, depth, 0, 0, 0,
        new THREE.MeshStandardMaterial({ color: 0x77736a }));

    const roof = part(
        width + 1, 0.6, depth + 1,
        0, height + 0.3, 0,
        roofMaterial
    );

    buildingRoofs.push({
        minX: x - width / 2,
        maxX: x + width / 2,
        minZ: z - depth / 2,
        maxZ: z + depth / 2,
        roof
    });

    const glass = new THREE.MeshStandardMaterial({
        color: 0x8ed5e8,
        transparent: true,
        opacity: 0.65
    });

    part(2, 1.5, 0.08, -width * 0.25, height * 0.65,
        -depth / 2 - 0.28, glass);

    part(2, 1.5, 0.08, width * 0.25, height * 0.65,
        -depth / 2 - 0.28, glass);

    addWallCollider(x - width / 2, z, t, depth);
    addWallCollider(x + width / 2, z, t, depth);

    addWallCollider(
        x - width / 2 + sideWidth / 2,
        z - depth / 2,
        sideWidth,
        t
    );

    addWallCollider(
        x + width / 2 - sideWidth / 2,
        z - depth / 2,
        sideWidth,
        t
    );

    addWallCollider(x, z + depth / 2, width, t);
}

makeBuilding(-25, -20, 12, 10, 6, 0xe4c58d);
makeBuilding(25, -30, 14, 12, 7, 0xd8d2bd);
makeBuilding(-35, 25, 18, 14, 8, 0x8caa9b, true);
makeBuilding(35, 25, 20, 16, 8, 0x9b9b9b, true);
makeBuilding(0, -48, 12, 10, 6, 0xd9b47c);

// 木
for (let i = 0; i < 100; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = 15 + Math.random() * 65;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;

    if (Math.hypot(x, z) < 10) continue;

    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.5, 3, 8),
        new THREE.MeshStandardMaterial({ color: 0x70452b })
    );
    trunk.position.y = 1.5;
    trunk.castShadow = true;
    tree.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(2.1, 5, 8),
        new THREE.MeshStandardMaterial({ color: 0x176b35 })
    );
    leaves.position.y = 5;
    leaves.castShadow = true;
    tree.add(leaves);

    tree.position.set(x, 4.1, z);
    scene.add(tree);

    treeColliders.push({ x, z, r: 0.9 });
}

// ストーム
const storm = new THREE.Mesh(
    new THREE.RingGeometry(79, 80, 100),
    new THREE.MeshBasicMaterial({
        color: 0x36aaff,
        side: THREE.DoubleSide
    })
);
storm.rotation.x = -Math.PI / 2;
storm.position.y = 5;
scene.add(storm);

let stormRadius = 80;
let stormTimer = 90;
let health = 100;
let ammo = 30;
let gameOver = false;

// UI
const healthUI = document.createElement("div");
healthUI.style.cssText =
    "position:fixed;bottom:25px;left:25px;color:white;font-size:20px;text-shadow:2px 2px 4px black;z-index:3;";
document.body.appendChild(healthUI);

const ammoUI = document.createElement("div");
ammoUI.style.cssText =
    "position:fixed;bottom:25px;right:30px;color:white;font-size:24px;text-shadow:2px 2px 4px black;z-index:3;";
document.body.appendChild(ammoUI);

const stormUI = document.createElement("div");
stormUI.style.cssText =
    "position:fixed;top:65px;left:20px;color:white;font-size:17px;text-shadow:2px 2px 4px black;z-index:3;";
document.body.appendChild(stormUI);

const crosshair = document.createElement("div");
crosshair.textContent = "+";
crosshair.style.cssText =
    "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);font-size:28px;color:white;text-shadow:0 0 5px black;pointer-events:none;z-index:3;";
document.body.appendChild(crosshair);

const message = document.getElementById("message");

function updateHUD() {
    healthUI.textContent = "体力：" + Math.max(0, Math.ceil(health));
    ammoUI.textContent = "弾数：" + ammo + " / 30";
    stormUI.textContent = "ストーム：" + Math.ceil(stormTimer) + "秒";
}

function endGame() {
    if (gameOver) return;
    gameOver = true;
    document.exitPointerLock?.();

    message.textContent = "ゲームオーバー";
    message.style.cssText =
        "position:fixed;top:40%;left:50%;transform:translate(-50%,-50%);font-size:48px;color:white;text-shadow:0 0 10px black;z-index:10;";
}

// プレイヤー
function makePlayer() {
    const group = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1.5, 0.6),
        new THREE.MeshStandardMaterial({ color: 0x2875d0 })
    );
    body.position.y = 1.3;
    body.castShadow = true;
    group.add(body);

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0xffc89b })
    );
    head.position.y = 2.35;
    group.add(head);

    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x26354b });

    for (const x of [-0.25, 0.25]) {
        const leg = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.8, 0.3),
            legMaterial
        );
        leg.position.set(x, 0.4, 0);
        group.add(leg);
    }

    const gun = new THREE.Mesh(
        new THREE.BoxGeometry(0.25, 0.25, 1.2),
        new THREE.MeshStandardMaterial({ color: 0x30343b })
    );
    gun.position.set(0.65, 1.5, -0.6);
    group.add(gun);

    group.traverse(obj => {
        if (obj.isMesh) obj.castShadow = true;
    });

    scene.add(group);
    return group;
}

const player = makePlayer();
player.position.set(0, 4.2, 0);

// 操作
const keys = {};
let yaw = 0;
let pitch = 0.15;
let started = false;
let velocityY = 0;
let grounded = true;

document.addEventListener("keydown", e => {
    keys[e.code] = true;

    if (e.code === "KeyR" && ammo < 30) {
        ammo = 30;
        updateHUD();
    }
});

document.addEventListener("keyup", e => {
    keys[e.code] = false;
});

document.getElementById("startButton")?.addEventListener("click", () => {
    started = true;
    document.getElementById("instructions").style.display = "none";
    renderer.domElement.requestPointerLock();
});

document.addEventListener("mousemove", e => {
    if (document.pointerLockElement !== renderer.domElement) return;

    yaw -= e.movementX * 0.002;
    pitch -= e.movementY * 0.002;
    pitch = Math.max(-0.35, Math.min(0.8, pitch));
});

document.addEventListener("mousedown", e => {
    if (!started || gameOver || e.button !== 0) return;

    if (ammo > 0) {
        ammo--;
        updateHUD();
    }
});

// 当たり判定
function collidesAt(x, z) {
    const radius = 0.55;

    for (const c of buildingColliders) {
        const closestX = Math.max(c.minX, Math.min(x, c.maxX));
        const closestZ = Math.max(c.minZ, Math.min(z, c.maxZ));

        const dx = x - closestX;
        const dz = z - closestZ;

        if (dx * dx + dz * dz < radius * radius) {
            return true;
        }
    }

    for (const tree of treeColliders) {
        if (Math.hypot(x - tree.x, z - tree.z) < radius + tree.r) {
            return true;
        }
    }

    return false;
}

// 屋根の透明化
function updateRoofVisibility() {
    const x = player.position.x;
    const z = player.position.z;

    for (const building of buildingRoofs) {
        const inside =
            x > building.minX + 0.8 &&
            x < building.maxX - 0.8 &&
            z > building.minZ + 0.8 &&
            z < building.maxZ - 0.8;

        building.roof.material.transparent = inside;
        building.roof.material.opacity = inside ? 0.12 : 1;
        building.roof.material.depthWrite = !inside;
        building.roof.material.needsUpdate = true;
    }
}

// 移動
function updateMovement(delta) {
    if (!started || gameOver) return;

    let speed = keys.ShiftLeft || keys.ShiftRight ? 0.16 : 0.09;
    speed *= Math.min(delta / 16.67, 2);

    const forward = new THREE.Vector3(
        -Math.sin(yaw), 0, -Math.cos(yaw)
    );

    const right = new THREE.Vector3(
        Math.cos(yaw), 0, -Math.sin(yaw)
    );

    let dx = 0;
    let dz = 0;

    if (keys.KeyW) {
        dx += forward.x;
        dz += forward.z;
    }
    if (keys.KeyS) {
        dx -= forward.x;
        dz -= forward.z;
    }
    if (keys.KeyA) {
        dx -= right.x;
        dz -= right.z;
    }
    if (keys.KeyD) {
        dx += right.x;
        dz += right.z;
    }

    const length = Math.hypot(dx, dz);

    if (length > 0) {
        dx = dx / length * speed;
        dz = dz / length * speed;

        const nextX = player.position.x + dx;
        if (!collidesAt(nextX, player.position.z)) {
            player.position.x = nextX;
        }

        const nextZ = player.position.z + dz;
        if (!collidesAt(player.position.x, nextZ)) {
            player.position.z = nextZ;
        }

        player.rotation.y = yaw;
    }

    const distance = Math.hypot(player.position.x, player.position.z);
    if (distance > 80) {
        const scale = 80 / distance;
        player.position.x *= scale;
        player.position.z *= scale;
    }

    if (keys.Space && grounded) {
        velocityY = 0.22;
        grounded = false;
    }

    if (!grounded) {
        player.position.y += velocityY;
        velocityY -= 0.012;

        if (player.position.y <= 4.2) {
            player.position.y = 4.2;
            velocityY = 0;
            grounded = true;
        }
    }

    updateRoofVisibility();

    const offset = new THREE.Vector3(
        Math.sin(yaw) * 12,
        9 - pitch * 3,
        Math.cos(yaw) * 12
    );

    camera.position.copy(player.position).add(offset);
    camera.lookAt(
        player.position.x,
        player.position.y + 0.2,
        player.position.z
    );
}

// ゲーム更新
let previousTime = performance.now();

function animate(now) {
    requestAnimationFrame(animate);

    const delta = Math.min(now - previousTime, 50);
    previousTime = now;

    updateMovement(delta);

    if (started && !gameOver) {
        stormTimer -= delta / 1000;

        if (stormTimer <= 0) {
            stormTimer = 90;
            stormRadius = Math.max(10, stormRadius - 10);
        }

        storm.scale.setScalar(stormRadius / 80);

        const distance = Math.hypot(
            player.position.x,
            player.position.z
        );

        if (distance > stormRadius) {
            health -= delta / 1000 * 3;
            if (health <= 0) endGame();
        }

        updateHUD();
    }

    renderer.render(scene, camera);
}

updateHUD();
requestAnimationFrame(animate);

window.addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
});
