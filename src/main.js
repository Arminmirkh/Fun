// Minimal Three.js bike demo with wheelie and WASD controls

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Scene & Camera
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0e12);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
// Initial camera position to view the bike
camera.position.set(0, 2.0, 5);
camera.lookAt(0, 0.7, 0);

// Controls - Mouse camera controls (can toggle with 'C')
let cameraMode = 'follow'; // 'follow' or 'orbit'
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;
orbit.dampingFactor = 0.05;
orbit.enablePan = true;
orbit.enableZoom = true;
orbit.zoomSpeed = 1.2;
orbit.rotateSpeed = 0.5;
orbit.panSpeed = 0.8;
orbit.maxPolarAngle = Math.PI * 0.49;
orbit.minDistance = 2;
orbit.maxDistance = 40;
orbit.target.set(0, 0.7, 0);
orbit.enabled = false; // Start with follow camera

// Configure mouse buttons: Left=rotate, Middle=pan, Right=zoom
orbit.mouseButtons = {
	LEFT: THREE.MOUSE.ROTATE,
	MIDDLE: THREE.MOUSE.PAN,
	RIGHT: THREE.MOUSE.DOLLY // Zoom
};

// Prevent right-click context menu
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

// Lights
const hemi = new THREE.HemisphereLight(0xffffff, 0x223344, 0.6);
scene.add(hemi);

const dir = new THREE.DirectionalLight(0xffffff, 1.0);
dir.position.set(5, 10, 4);
dir.castShadow = true;
dir.shadow.mapSize.set(2048, 2048);
dir.shadow.camera.near = 1;
dir.shadow.camera.far = 50;
dir.shadow.camera.left = -20;
dir.shadow.camera.right = 20;
dir.shadow.camera.top = 20;
dir.shadow.camera.bottom = -20;
dir.shadow.bias = -0.0001;
scene.add(dir);

// Ground with grass-like appearance
const groundMat = new THREE.MeshStandardMaterial({ color: 0x2d5a2d, roughness: 0.95, metalness: 0.0 });
const ground = new THREE.Mesh(new THREE.CircleGeometry(200, 64), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Helper function to create a tree
function createTree(x, z, height = 3, trunkRadius = 0.15) {
	const treeGroup = new THREE.Group();
	
	// Trunk
	const trunkGeometry = new THREE.CylinderGeometry(trunkRadius, trunkRadius * 1.2, height * 0.6, 8);
	const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x4a2a1a, roughness: 0.9, metalness: 0.0 });
	const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
	trunk.position.y = height * 0.3;
	trunk.castShadow = true;
	trunk.receiveShadow = true;
	treeGroup.add(trunk);
	
	// Foliage (multiple spheres for natural look)
	const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x2d5a2d, roughness: 0.95, metalness: 0.0 });
	
	// Main crown
	const crown1 = new THREE.Mesh(new THREE.SphereGeometry(height * 0.4, 8, 8), foliageMaterial);
	crown1.position.y = height * 0.7;
	crown1.castShadow = true;
	crown1.receiveShadow = true;
	treeGroup.add(crown1);
	
	// Secondary crown
	const crown2 = new THREE.Mesh(new THREE.SphereGeometry(height * 0.35, 8, 8), foliageMaterial);
	crown2.position.y = height * 0.85;
	crown2.position.x = height * 0.15;
	crown2.castShadow = true;
	treeGroup.add(crown2);
	
	// Small crown
	const crown3 = new THREE.Mesh(new THREE.SphereGeometry(height * 0.3, 8, 8), foliageMaterial);
	crown3.position.y = height * 0.9;
	crown3.position.x = -height * 0.12;
	crown3.position.z = height * 0.1;
	crown3.castShadow = true;
	treeGroup.add(crown3);
	
	treeGroup.position.set(x, 0, z);
	return treeGroup;
}

// Helper function to create a park bench
function createBench(x, z, rotation = 0) {
	const benchGroup = new THREE.Group();
	
	const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8, metalness: 0.0 });
	const metalMat = new THREE.MeshStandardMaterial({ color: 0x666666, roughness: 0.3, metalness: 0.7 });
	
	// Seat (horizontal plank)
	const seat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.3), woodMat);
	seat.position.y = 0.45;
	seat.castShadow = true;
	seat.receiveShadow = true;
	benchGroup.add(seat);
	
	// Backrest
	const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 0.05), woodMat);
	backrest.position.set(0, 0.65, -0.125);
	backrest.castShadow = true;
	benchGroup.add(backrest);
	
	// Legs (4 legs)
	const legGeometry = new THREE.BoxGeometry(0.05, 0.45, 0.05);
	for (let i = 0; i < 2; i++) {
		for (let j = 0; j < 2; j++) {
			const leg = new THREE.Mesh(legGeometry, metalMat);
			leg.position.set((i - 0.5) * 1.1, 0.225, (j - 0.5) * 0.25);
			leg.castShadow = true;
			leg.receiveShadow = true;
			benchGroup.add(leg);
		}
	}
	
	benchGroup.position.set(x, 0, z);
	benchGroup.rotation.y = rotation;
	return benchGroup;
}

// Create park environment
const parkObjects = new THREE.Group();

// Trees around the park
const treePositions = [
	[8, 5], [12, -3], [-6, 8], [-10, -5], [15, 10],
	[-8, 12], [5, -8], [-12, 3], [18, -2], [-15, 8],
	[3, 15], [-7, -10], [10, 12], [-12, -8], [20, 5]
];

treePositions.forEach(([x, z]) => {
	const height = 2.5 + Math.random() * 1.5;
	const tree = createTree(x, z, height, 0.1 + Math.random() * 0.05);
	parkObjects.add(tree);
});

// Benches scattered around
const benchPositions = [
	[6, 6, 0], [-8, 7, Math.PI / 4], [10, -4, -Math.PI / 6],
	[-5, -6, Math.PI / 3], [14, 8, -Math.PI / 4]
];

benchPositions.forEach(([x, z, rot]) => {
	const bench = createBench(x, z, rot);
	parkObjects.add(bench);
});

// Helper function to create a chair
function createChair(x, z, rotation = 0) {
	const chairGroup = new THREE.Group();
	
	const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8, metalness: 0.0 });
	
	// Seat
	const seat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.4), woodMat);
	seat.position.y = 0.4;
	seat.castShadow = true;
	seat.receiveShadow = true;
	chairGroup.add(seat);
	
	// Backrest
	const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.03), woodMat);
	backrest.position.set(0, 0.575, -0.185);
	backrest.castShadow = true;
	chairGroup.add(backrest);
	
	// Legs (4 legs)
	const legGeometry = new THREE.BoxGeometry(0.03, 0.4, 0.03);
	const legPositions = [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]];
	legPositions.forEach(([x, z]) => {
		const leg = new THREE.Mesh(legGeometry, woodMat);
		leg.position.set(x, 0.2, z);
		leg.castShadow = true;
		leg.receiveShadow = true;
		chairGroup.add(leg);
	});
	
	chairGroup.position.set(x, 0, z);
	chairGroup.rotation.y = rotation;
	return chairGroup;
}

// Helper function to create a picnic table
function createPicnicTable(x, z, rotation = 0) {
	const tableGroup = new THREE.Group();
	
	const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8, metalness: 0.0 });
	
	// Table top
	const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.8), woodMat);
	top.position.y = 0.7;
	top.castShadow = true;
	top.receiveShadow = true;
	tableGroup.add(top);
	
	// Bench seats
	const bench1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.3), woodMat);
	bench1.position.set(0, 0.4, 0.5);
	bench1.castShadow = true;
	tableGroup.add(bench1);
	
	const bench2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.3), woodMat);
	bench2.position.set(0, 0.4, -0.5);
	bench2.castShadow = true;
	tableGroup.add(bench2);
	
	// Table legs
	const legGeometry = new THREE.BoxGeometry(0.05, 0.7, 0.05);
	const legPositions = [[-0.7, 0.35], [0.7, 0.35], [-0.7, -0.35], [0.7, -0.35]];
	legPositions.forEach(([x, z]) => {
		const leg = new THREE.Mesh(legGeometry, woodMat);
		leg.position.set(x, 0.35, z);
		leg.castShadow = true;
		leg.receiveShadow = true;
		tableGroup.add(leg);
	});
	
	// Bench supports
	legPositions.forEach(([x, z]) => {
		const support = new THREE.Mesh(legGeometry, woodMat);
		support.position.set(x, 0.2, z + (z > 0 ? 0.35 : -0.35));
		support.castShadow = true;
		tableGroup.add(support);
	});
	
	tableGroup.position.set(x, 0, z);
	tableGroup.rotation.y = rotation;
	return tableGroup;
}

// Helper function to create a trash can
function createTrashCan(x, z) {
	const trashGroup = new THREE.Group();
	
	const metalMat = new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.4, metalness: 0.6 });
	const lidMat = new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.3, metalness: 0.7 });
	
	// Can body
	const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.6, 16), metalMat);
	body.position.y = 0.3;
	body.castShadow = true;
	body.receiveShadow = true;
	trashGroup.add(body);
	
	// Lid
	const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 16), lidMat);
	lid.position.y = 0.615;
	lid.castShadow = true;
	trashGroup.add(lid);
	
	trashGroup.position.set(x, 0, z);
	return trashGroup;
}

// Add chairs
const chairPositions = [
	[4, 8, 0], [-6, 9, Math.PI / 3], [12, 6, -Math.PI / 4],
	[-4, -8, Math.PI / 6], [8, -6, Math.PI / 2]
];

chairPositions.forEach(([x, z, rot]) => {
	const chair = createChair(x, z, rot);
	parkObjects.add(chair);
});

// Add picnic tables
const tablePositions = [
	[-10, 10, Math.PI / 4], [15, -8, -Math.PI / 6], [8, 12, 0]
];

tablePositions.forEach(([x, z, rot]) => {
	const table = createPicnicTable(x, z, rot);
	parkObjects.add(table);
});

// Add trash cans
const trashPositions = [
	[5, 5], [-7, 8], [11, -5], [-9, -7], [16, 7]
];

trashPositions.forEach(([x, z]) => {
	const trash = createTrashCan(x, z);
	parkObjects.add(trash);
});

scene.add(parkObjects);

// Helper to make a realistic bike wheel
function createWheel(radius = 0.34, tube = 0.05) {
	const wheelGroup = new THREE.Group();
	
	// Tire (outer black rubber)
	const tireGeometry = new THREE.TorusGeometry(radius, tube * 0.8, 16, 32);
	const tireMaterial = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9, metalness: 0.0 });
	const tire = new THREE.Mesh(tireGeometry, tireMaterial);
	tire.rotation.y = Math.PI / 2;
	tire.castShadow = true;
	tire.receiveShadow = true;
	wheelGroup.add(tire);
	
	// Rim (inner metal ring)
	const rimGeometry = new THREE.TorusGeometry(radius * 0.85, 0.015, 16, 32);
	const rimMaterial = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.3, metalness: 0.8 });
	const rim = new THREE.Mesh(rimGeometry, rimMaterial);
	rim.rotation.y = Math.PI / 2;
	rim.castShadow = true;
	wheelGroup.add(rim);
	
	// Hub (center)
	const hubGeometry = new THREE.CylinderGeometry(0.04, 0.04, 0.02, 16);
	const hubMaterial = new THREE.MeshStandardMaterial({ color: 0x666666, roughness: 0.4, metalness: 0.6 });
	const hub = new THREE.Mesh(hubGeometry, hubMaterial);
	hub.rotation.z = Math.PI / 2;
	hub.castShadow = true;
	wheelGroup.add(hub);
	
	// Simple spokes (radial lines)
	const spokeGeometry = new THREE.CylinderGeometry(0.003, 0.003, radius * 0.7, 8);
	const spokeMaterial = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.5, metalness: 0.5 });
	for (let i = 0; i < 12; i++) {
		const angle = (i / 12) * Math.PI * 2;
		const spoke = new THREE.Mesh(spokeGeometry, spokeMaterial);
		spoke.rotation.z = Math.PI / 2;
		spoke.rotation.y = angle;
		spoke.position.set(
			Math.cos(angle) * radius * 0.35,
			0,
			Math.sin(angle) * radius * 0.35
		);
		wheelGroup.add(spoke);
	}
	
	return wheelGroup;
}

// Build a very simple bike model with hierarchy: rearPivot -> bikeGroup
// Wheelie rotates bikeGroup around the rear wheel contact point by pitching up
const bikeRoot = new THREE.Group(); // for whole bike translation + yaw
scene.add(bikeRoot);

const rearPivot = new THREE.Group(); // pivot point at rear wheel axle height
bikeRoot.add(rearPivot);

const bikeGroup = new THREE.Group(); // rotating group for wheelies
rearPivot.add(bikeGroup);

// Realistic bike dimensions (in meters)
const wheelRadius = 0.34; // ~26" wheel = 0.33m radius (realistic bike wheel size)
const wheelbase = 1.1; // Realistic wheelbase for a bike
const frameTopY = 0.65; // Top tube height
const seatHeight = 0.95; // Seat height
const handlebarHeight = 0.75; // Handlebar height

// Rear wheel (positioned at origin in bikeRoot space)
const rearWheel = createWheel(wheelRadius, 0.06);
rearWheel.position.set(0, wheelRadius, 0);
bikeRoot.add(rearWheel);

// Front wheel
const frontWheel = createWheel(wheelRadius, 0.06);
frontWheel.position.set(0, wheelRadius, -wheelbase);
bikeGroup.add(frontWheel);

// Frame materials
const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.7, roughness: 0.3 });
const chromeMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.1 });

// Top tube (horizontal bar)
const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, wheelbase * 0.55, 8), frameMat);
topTube.rotation.z = Math.PI / 2;
topTube.position.set(0, frameTopY, -wheelbase * 0.4);
topTube.castShadow = true;
bikeGroup.add(topTube);

// Down tube (from handlebar to bottom bracket)
const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 8), frameMat);
downTube.rotation.z = Math.PI / 2;
downTube.rotation.y = Math.PI / 6;
downTube.position.set(0, frameTopY - 0.2, -wheelbase * 0.7);
downTube.castShadow = true;
bikeGroup.add(downTube);

// Seat tube (vertical at rear)
const seatTube = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), frameMat);
seatTube.position.set(0, frameTopY + 0.25, -wheelbase * 0.1);
seatTube.castShadow = true;
bikeGroup.add(seatTube);

// Chain stay (rear triangle)
const chainStay = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, wheelbase * 0.35, 8), frameMat);
chainStay.rotation.z = Math.PI / 2;
chainStay.rotation.y = -Math.PI / 6;
chainStay.position.set(0, wheelRadius + 0.1, -wheelbase * 0.15);
chainStay.castShadow = true;
bikeGroup.add(chainStay);

// Seat (more realistic shape - rounded)
const seat = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.22), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 }));
seat.position.set(0, seatHeight, -wheelbase * 0.25);
// Add rounded corners effect with additional geometry
const seatNose = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 }));
seatNose.scale.set(1, 0.3, 1);
seatNose.position.set(0, seatHeight + 0.015, -wheelbase * 0.15);
seatNose.castShadow = true;
bikeGroup.add(seatNose);
seat.castShadow = true;
bikeGroup.add(seat);

// Seat post
const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 8), chromeMat);
seatPost.position.set(0, seatHeight - 0.15, -wheelbase * 0.25);
seatPost.castShadow = true;
bikeGroup.add(seatPost);

// Handlebar stem
const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.12, 8), chromeMat);
stem.position.set(0, handlebarHeight - 0.06, -wheelbase);
stem.castShadow = true;
bikeGroup.add(stem);

// Handlebar
const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), chromeMat);
handlebar.rotation.z = Math.PI / 2;
handlebar.position.set(0, handlebarHeight, -wheelbase);
handlebar.castShadow = true;
bikeGroup.add(handlebar);

// Front fork
const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 8), chromeMat);
fork.position.set(0, handlebarHeight - 0.25, -wheelbase + 0.05);
fork.rotation.x = Math.PI / 2.8;
fork.castShadow = true;
bikeGroup.add(fork);

// Bottom bracket / crank area
const bottomBracket = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 12), frameMat);
bottomBracket.rotation.z = Math.PI / 2;
bottomBracket.position.set(0, wheelRadius + 0.15, -wheelbase * 0.6);
bottomBracket.castShadow = true;
bikeGroup.add(bottomBracket);

// Chainring (front gear)
const chainring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.01, 8, 16), chromeMat);
chainring.rotation.x = Math.PI / 2;
chainring.position.set(0, wheelRadius + 0.15, -wheelbase * 0.6);
chainring.castShadow = true;
bikeGroup.add(chainring);

// Pedals
const pedalMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.5, roughness: 0.4 });
const leftPedal = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.05), pedalMat);
leftPedal.position.set(-0.1, wheelRadius + 0.15, -wheelbase * 0.6);
leftPedal.castShadow = true;
bikeGroup.add(leftPedal);

const rightPedal = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.05), pedalMat);
rightPedal.position.set(0.1, wheelRadius + 0.15, -wheelbase * 0.6);
rightPedal.castShadow = true;
bikeGroup.add(rightPedal);

// Crank arms
const crankMat = new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.6, roughness: 0.3 });
const leftCrank = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.17, 8), crankMat);
leftCrank.rotation.z = Math.PI / 2;
leftCrank.position.set(-0.085, wheelRadius + 0.15, -wheelbase * 0.6);
leftCrank.castShadow = true;
bikeGroup.add(leftCrank);

const rightCrank = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.17, 8), crankMat);
rightCrank.rotation.z = Math.PI / 2;
rightCrank.position.set(0.085, wheelRadius + 0.15, -wheelbase * 0.6);
rightCrank.castShadow = true;
bikeGroup.add(rightCrank);

// Chain (simplified as a series of links around chainring)
const chainMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.8, roughness: 0.2 });
const chainringRadius = 0.08;
const chainRadius = chainringRadius + 0.01; // Slightly larger than chainring
for (let i = 0; i < 24; i++) {
	const angle = (i / 24) * Math.PI * 2;
	const chainLink = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.012), chainMat);
	chainLink.position.set(
		Math.cos(angle) * chainRadius,
		wheelRadius + 0.15 + Math.sin(angle) * chainRadius,
		-wheelbase * 0.6
	);
	chainLink.rotation.z = angle;
	chainLink.castShadow = true;
	bikeGroup.add(chainLink);
}

// Brake cables (front and rear)
const cableMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.3, roughness: 0.7 });
const cableGeometry = new THREE.CylinderGeometry(0.002, 0.002, 0.5, 8);

// Front brake cable
const frontCable = new THREE.Mesh(cableGeometry, cableMat);
frontCable.position.set(0, handlebarHeight - 0.1, -wheelbase + 0.1);
frontCable.rotation.x = Math.PI / 2.5;
frontCable.castShadow = true;
bikeGroup.add(frontCable);

// Rear brake cable
const rearCable = new THREE.Mesh(cableGeometry, cableMat);
rearCable.position.set(0, frameTopY - 0.1, -wheelbase * 0.3);
rearCable.rotation.x = -Math.PI / 3;
rearCable.castShadow = true;
bikeGroup.add(rearCable);

// Brake levers on handlebars
const brakeLeverMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.5, roughness: 0.4 });
const leftBrakeLever = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.03), brakeLeverMat);
leftBrakeLever.position.set(-0.25, handlebarHeight, -wheelbase);
leftBrakeLever.rotation.z = Math.PI / 6;
leftBrakeLever.castShadow = true;
bikeGroup.add(leftBrakeLever);

const rightBrakeLever = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.03), brakeLeverMat);
rightBrakeLever.position.set(0.25, handlebarHeight, -wheelbase);
rightBrakeLever.rotation.z = -Math.PI / 6;
rightBrakeLever.castShadow = true;
bikeGroup.add(rightBrakeLever);

// Brake calipers (front and rear)
const caliperMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.7, roughness: 0.3 });
const frontCaliper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.04), caliperMat);
frontCaliper.position.set(0, wheelRadius + 0.05, -wheelbase + 0.02);
frontCaliper.castShadow = true;
bikeGroup.add(frontCaliper);

const rearCaliper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.04), caliperMat);
rearCaliper.position.set(0, wheelRadius + 0.05, 0.02);
rearCaliper.castShadow = true;
bikeRoot.add(rearCaliper);

// Gear shifter on handlebar
const shifterMat = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8, roughness: 0.2 });
const shifter = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.08, 8), shifterMat);
shifter.position.set(0.15, handlebarHeight + 0.02, -wheelbase);
shifter.castShadow = true;
bikeGroup.add(shifter);

// Water bottle cage
const cageMat = new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.7, roughness: 0.3 });
const cageBase = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.02), cageMat);
cageBase.position.set(0.15, frameTopY - 0.1, -wheelbase * 0.5);
cageBase.castShadow = true;
bikeGroup.add(cageBase);
// Cage rings
for (let i = 0; i < 2; i++) {
	const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.002, 8, 16), cageMat);
	ring.rotation.x = Math.PI / 2;
	ring.position.set(0.15, frameTopY - 0.1 + (i - 0.5) * 0.08, -wheelbase * 0.5);
	ring.castShadow = true;
	bikeGroup.add(ring);
}

// Wheel reflectors (safety reflectors on spokes)
const reflectorMat = new THREE.MeshStandardMaterial({ 
	color: 0xff0000, 
	emissive: 0x330000, 
	roughness: 0.1, 
	metalness: 0.9 
});
// Front wheel reflectors
for (let i = 0; i < 3; i++) {
	const angle = (i / 3) * Math.PI * 2;
	const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.01), reflectorMat);
	reflector.position.set(
		Math.cos(angle) * wheelRadius * 0.5,
		0,
		Math.sin(angle) * wheelRadius * 0.5
	);
	reflector.rotation.y = angle;
	frontWheel.add(reflector);
}
// Rear wheel reflectors (red)
const rearReflectorMat = new THREE.MeshStandardMaterial({ 
	color: 0xff0000, 
	emissive: 0x330000, 
	roughness: 0.1, 
	metalness: 0.9 
});
for (let i = 0; i < 3; i++) {
	const angle = (i / 3) * Math.PI * 2;
	const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.01), rearReflectorMat);
	reflector.position.set(
		Math.cos(angle) * wheelRadius * 0.5,
		0,
		Math.sin(angle) * wheelRadius * 0.5
	);
	reflector.rotation.y = angle;
	rearWheel.add(reflector);
}

// Rear rack (pannier rack)
const rackMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.6, roughness: 0.4 });
const rackTop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.3), rackMat);
rackTop.position.set(0, wheelRadius + 0.5, -wheelbase * 0.1);
rackTop.castShadow = true;
bikeGroup.add(rackTop);
// Rack supports
const rackSupport1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 8), rackMat);
rackSupport1.position.set(-0.15, wheelRadius + 0.35, -wheelbase * 0.1);
rackSupport1.castShadow = true;
bikeGroup.add(rackSupport1);
const rackSupport2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 8), rackMat);
rackSupport2.position.set(0.15, wheelRadius + 0.35, -wheelbase * 0.1);
rackSupport2.castShadow = true;
bikeGroup.add(rackSupport2);

// Move rearPivot so its origin is at rear wheel contact point (on ground)
rearPivot.position.set(0, wheelRadius, 0);
// Offset bikeGroup so front wheel/parts maintain relative positions during rotation about rear contact
bikeGroup.position.set(0, -wheelRadius, 0);

// Physics-ish state
const keys = new Set();
let velocity = 0; // forward speed along local -Z
let yaw = 0; // heading around Y
let wheelAngular = 0; // wheel spin visual

// Tuning
const ACCEL = 6.0; // m/s^2
const BRAKE = 10.0; // stronger reverse
const MAX_SPEED = 12.0; // m/s
const TURN_RATE = 1.8; // rad/s at nominal speed
const FRICTION = 1.2; // linear drag per second

// Wheelie controls
let wheelieHeld = false;
let wheelieAngle = 0; // current pitch in radians (0..WHEELIE_MAX)
let wheelieVelocity = 0;
const WHEELIE_MAX = Math.PI * 0.35; // ~63 degrees
const WHEELIE_UP_ACCEL = 5.0; // rad/s^2 when holding space
const WHEELIE_DOWN_ACCEL = 6.0; // rad/s^2 when released

// Input
window.addEventListener('keydown', (e) => {
	const k = e.key.toLowerCase();
	if (k === ' ') { wheelieHeld = true; e.preventDefault(); return; }
	if (k === 'c' || k === 'C') {
		// Toggle camera mode
		cameraMode = cameraMode === 'follow' ? 'orbit' : 'follow';
		orbit.enabled = cameraMode === 'orbit';
		if (cameraMode === 'orbit') {
			orbit.target.copy(bikeRoot.position);
			orbit.target.y = 0.7;
		}
		return;
	}
	if (['w','a','s','d'].includes(k)) { keys.add(k); }
});

window.addEventListener('keyup', (e) => {
	const k = e.key.toLowerCase();
	if (k === ' ') { wheelieHeld = false; return; }
	if (['w','a','s','d'].includes(k)) { keys.delete(k); }
});

// Resize
window.addEventListener('resize', () => {
	const w = window.innerWidth;
	const h = window.innerHeight;
	renderer.setSize(w, h);
	camera.aspect = w / h;
	camera.updateProjectionMatrix();
});

// Camera follow params (adjusted for smaller bike)
const cameraOffset = new THREE.Vector3(0, 1.8, 4.5);
const cameraLookOffset = new THREE.Vector3(0, 1.0, -1.2);
const cameraTarget = new THREE.Vector3();

// Main loop
let last = performance.now();
function tick(now) {
	const dt = Math.min(0.033, (now - last) / 1000);
	last = now;

	updatePhysics(dt);
	if (orbit.enabled) {
		orbit.update(); // damping if user orbits
	}
	renderer.render(scene, camera);
	requestAnimationFrame(tick);
}

requestAnimationFrame(tick);

function updatePhysics(dt) {
	// Accel/brake input
	if (keys.has('w')) velocity += ACCEL * dt;
	if (keys.has('s')) velocity -= BRAKE * dt;

	// Clamp speed and apply friction
	velocity = Math.max(Math.min(velocity, MAX_SPEED), -MAX_SPEED * 0.4);
	const sign = Math.sign(velocity);
	const mag = Math.max(0, Math.abs(velocity) - FRICTION * dt);
	velocity = mag * sign;

	// Steering scales with speed
	let steer = 0;
	if (keys.has('a')) steer += 1;
	if (keys.has('d')) steer -= 1;
	const speedFactor = THREE.MathUtils.clamp(Math.abs(velocity) / 6, 0, 1);
	yaw += steer * TURN_RATE * speedFactor * dt;

	// Update root orientation
	bikeRoot.rotation.set(0, yaw, 0);

	// Advance position along -Z in local space
	const forwardLocal = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0,1,0), yaw);
	bikeRoot.position.addScaledVector(forwardLocal, velocity * dt);

	// Wheelie physics: integrate pitch around rear contact
	if (wheelieHeld) {
		wheelieVelocity += WHEELIE_UP_ACCEL * dt;
	} else {
		wheelieVelocity -= WHEELIE_DOWN_ACCEL * dt;
	}
	wheelieVelocity = THREE.MathUtils.clamp(wheelieVelocity, -3.5, 3.5);
	wheelieAngle = THREE.MathUtils.clamp(wheelieAngle + wheelieVelocity * dt, 0, WHEELIE_MAX);
	if (wheelieAngle === 0 && wheelieVelocity < 0) wheelieVelocity = 0;
	if (wheelieAngle === WHEELIE_MAX && wheelieVelocity > 0) wheelieVelocity = 0;

	// Apply pitch to bikeGroup about rear contact
	bikeGroup.rotation.set(wheelieAngle, 0, 0);

	// Spin wheels visually by distance traveled
	const distance = Math.abs(velocity) * dt;
	const spin = (distance / (2 * Math.PI * wheelRadius)) * 2 * Math.PI;
	wheelAngular += spin * Math.sign(velocity);
	// Rotate wheels around X axis to make them roll forward
	rearWheel.rotation.x = wheelAngular;
	frontWheel.rotation.x = wheelAngular;

	// Keep wheels on the ground (no vertical physics in this simple demo)
	bikeRoot.position.y = 0;

	// Camera follow (soft) - only if orbit controls are disabled
	if (cameraMode === 'follow') {
		const worldOffset = cameraOffset.clone().applyAxisAngle(new THREE.Vector3(0,1,0), yaw);
		const camPos = bikeRoot.position.clone().add(worldOffset);
		camera.position.lerp(camPos, 1 - Math.pow(0.92, dt * 60)); // smoother lerp

		cameraTarget.copy(bikeRoot.position);
		const lookOffset = cameraLookOffset.clone().applyAxisAngle(new THREE.Vector3(0,1,0), yaw);
		cameraTarget.add(lookOffset);
		camera.lookAt(cameraTarget);
	} else {
		// Update orbit target to follow bike
		orbit.target.lerp(bikeRoot.position.clone().setY(0.7), 1 - Math.pow(0.95, dt * 60));
	}
}


