import {OrbitControls} from './OrbitControls.js'

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
// Set background color
scene.background = new THREE.Color(0x1a1a2e);

// Add lights to the scene
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(5, 20, -20);
scene.add(directionalLight);

// Enable shadows
renderer.shadowMap.enabled = true;
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.camera.near = 0.5;
directionalLight.shadow.camera.far = 100;
directionalLight.shadow.camera.left = -20;
directionalLight.shadow.camera.right = 20;
directionalLight.shadow.camera.top = 20;
directionalLight.shadow.camera.bottom = -70;

function degrees_to_radians(degrees) {
  var pi = Math.PI;
  return degrees * (pi/180);
}


function createBox(width, height, depth, color, x, y, z, shininess = 30) {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const material = new THREE.MeshPhongMaterial({
    color: color,
    shininess: shininess
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  return mesh;
}

function createDot(x, z, radius = 0.07) {
  const geometry = new THREE.CylinderGeometry(radius, radius, 0.02, 32);
  const material = new THREE.MeshPhongMaterial({ color: 0x222222 });
  const dot = new THREE.Mesh(geometry, material);

  dot.position.set(x, 0.16, z);
  dot.receiveShadow = true;
  scene.add(dot);

  return dot;
}

function createLaneArrow(x, z) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.35);
  shape.lineTo(-0.12, 0.2);
  shape.lineTo(0.12, 0.2);
  shape.lineTo(0, -0.35);

  const geometry = new THREE.ShapeGeometry(shape);
  const material = new THREE.MeshPhongMaterial({
    color: 0x5b2c06,
    side: THREE.DoubleSide
  });

  const arrow = new THREE.Mesh(geometry, material);
  arrow.rotation.x = -Math.PI / 2;
  arrow.position.set(x, 0.17, z);
  scene.add(arrow);

  return arrow;
}


// Create bowling lane
function createBowlingLane() {
  // Lane surface - original starter code
  const laneGeometry = new THREE.BoxGeometry(3.5, 0.2, 60);
  const laneMaterial = new THREE.MeshPhongMaterial({
    color: 0xDEB887,  // Light maple wood color
    shininess: 80
  });

  const lane = new THREE.Mesh(laneGeometry, laneMaterial);
  lane.position.set(0, 0, -30);  // Lane extends from Z=0 to Z=-60
  lane.receiveShadow = true;
  scene.add(lane);

  // Approach area - different shade before the foul line
  createBox(4.5, 0.18, 15, 0xCFA66B, 0, -0.01, 7.5, 60);

  // Pin deck area behind the pins
  createBox(4.2, 0.22, 4, 0xB8860B, 0, 0.02, -58.5, 70);

  // Foul line
  createBox(4.6, 0.03, 0.08, 0xffffff, 0, 0.16, 0, 10);

  // Gutters on both sides of the lane
  createBox(0.45, 0.12, 60, 0x333333, -2.15, -0.08, -30, 20);
  createBox(0.45, 0.12, 60, 0x333333, 2.15, -0.08, -30, 20);

  // Wooden side boards between the lane and the gutters
  createBox(0.08, 0.25, 60, 0x8B4513, -1.83, 0.04, -30, 40);
  createBox(0.08, 0.25, 60, 0x8B4513, 1.83, 0.04, -30, 40);

  // Lane arrows, about 15 units from the foul line
  const arrowPositions = [-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2];
  for (let x of arrowPositions) {
    createLaneArrow(x, -15);
  }

  // Approach dots - two rows on the approach area
  const dotPositions = [-1.2, -0.6, 0, 0.6, 1.2];
  for (let x of dotPositions) {
    createDot(x, 4);
    createDot(x, 8);
  }

  // Small guide dots near the beginning of the lane
  for (let x of dotPositions) {
    createDot(x, -2, 0.05);
  }
}


function createBowlingPin(x, z) {
  const pinGroup = new THREE.Group();

  // Pin shape using LatheGeometry
  const points = [];
  points.push(new THREE.Vector2(0.18, 0.0));   // base
  points.push(new THREE.Vector2(0.28, 0.15));  // lower body
  points.push(new THREE.Vector2(0.32, 0.45));  // widest body
  points.push(new THREE.Vector2(0.22, 0.75));  // upper body
  points.push(new THREE.Vector2(0.13, 0.95));  // neck
  points.push(new THREE.Vector2(0.14, 1.15));  // head lower
  points.push(new THREE.Vector2(0.08, 1.25));  // rounded top

  const pinGeometry = new THREE.LatheGeometry(points, 32);
  const pinMaterial = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    shininess: 70
  });

  const pinBody = new THREE.Mesh(pinGeometry, pinMaterial);
  pinBody.castShadow = true;
  pinBody.receiveShadow = true;
  pinGroup.add(pinBody);

  // Red stripe around the neck
  const stripeGeometry = new THREE.CylinderGeometry(0.155, 0.155, 0.08, 32);
  const stripeMaterial = new THREE.MeshPhongMaterial({
    color: 0xcc0000,
    shininess: 40
  });

  const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
  stripe.position.y = 0.88;
  stripe.castShadow = true;
  pinGroup.add(stripe);

  // Position pin on top of the lane/deck
  pinGroup.position.set(x, 0.13, z);
  scene.add(pinGroup);

  return pinGroup;
}

function createBowlingPins() {
  const pinPositions = [
    [0.0, -57.000],
    [-0.5, -57.866],
    [0.5, -57.866],
    [-1.0, -58.732],
    [0.0, -58.732],
    [1.0, -58.732],
    [-1.5, -59.598],
    [-0.5, -59.598],
    [0.5, -59.598],
    [1.5, -59.598]
  ];

  for (let position of pinPositions) {
    createBowlingPin(position[0], position[1]);
  }
}


function createBowlingBall() {
  const ballRadius = 0.45;

  // Main ball
  const ballGeometry = new THREE.SphereGeometry(ballRadius, 48, 48);
  const ballMaterial = new THREE.MeshPhongMaterial({
    color: 0xffb6c1,
    shininess: 120,
    specular: 0xffffff
  });

  const ball = new THREE.Mesh(ballGeometry, ballMaterial);
  ball.position.set(0, 0.55, 5); // on the approach area
  ball.castShadow = true;
  ball.receiveShadow = true;
  scene.add(ball);

  // Finger holes - small dark circles slightly above the ball surface
  const holeMaterial = new THREE.MeshPhongMaterial({
    color: 0x050505,
    shininess: 20
  });

  function addFingerHole(localX, localY, localZ, radius) {
    const holeGeometry = new THREE.CylinderGeometry(radius, radius, 0.03, 32);
    const hole = new THREE.Mesh(holeGeometry, holeMaterial);

    // Make the hole face the camera/front side
    hole.rotation.x = Math.PI / 2;

    hole.position.set(
      ball.position.x + localX,
      ball.position.y + localY,
      ball.position.z + localZ
    );

    scene.add(hole);
  }

  // Two adjacent holes and one offset thumb hole
  addFingerHole(-0.12, 0.18, 0.36, 0.06);
  addFingerHole(0.12, 0.18, 0.36, 0.06);
  addFingerHole(0.0, -0.02, 0.40, 0.075);
}

function createOverheadMonitor() {
  const monitorGroup = new THREE.Group();

  // Two support poles
  const poleMaterial = new THREE.MeshPhongMaterial({ color: 0x222222, shininess: 40 });

  const leftPoleGeometry = new THREE.CylinderGeometry(0.04, 0.04, 3.2, 24);
  const leftPole = new THREE.Mesh(leftPoleGeometry, poleMaterial);
  leftPole.position.set(-1.6, 2.2, -55);
  leftPole.castShadow = true;
  monitorGroup.add(leftPole);

  const rightPoleGeometry = new THREE.CylinderGeometry(0.04, 0.04, 3.2, 24);
  const rightPole = new THREE.Mesh(rightPoleGeometry, poleMaterial);
  rightPole.position.set(1.6, 2.2, -55);
  rightPole.castShadow = true;
  monitorGroup.add(rightPole);

  // Monitor frame
  const frameGeometry = new THREE.BoxGeometry(3.8, 1.4, 0.15);
  const frameMaterial = new THREE.MeshPhongMaterial({ color: 0x111111, shininess: 50 });
  const frame = new THREE.Mesh(frameGeometry, frameMaterial);
  frame.position.set(0, 3.8, -55);
  frame.castShadow = true;
  monitorGroup.add(frame);

  // Screen
  const screenGeometry = new THREE.BoxGeometry(3.4, 1.0, 0.04);
  const screenMaterial = new THREE.MeshPhongMaterial({
    color: 0x224488,
    emissive: 0x112244,
    shininess: 80
  });

  const screen = new THREE.Mesh(screenGeometry, screenMaterial);
  screen.position.set(0, 3.8, -54.91);
  monitorGroup.add(screen);

  // Simple title text on screen using canvas texture
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;

  const context = canvas.getContext("2d");
  context.fillStyle = "#1e3d7a";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = "white";
  context.font = "bold 46px Arial";
  context.textAlign = "center";
  context.fillText("BOWLING", 256, 90);

  context.font = "32px Arial";
  context.fillText("SCOREBOARD", 256, 145);

  context.font = "24px Arial";
  context.fillText("HW05 Static Scene", 256, 195);

  const texture = new THREE.CanvasTexture(canvas);
  const textMaterial = new THREE.MeshBasicMaterial({ map: texture });

  const textGeometry = new THREE.PlaneGeometry(3.2, 0.9);
  const textPlane = new THREE.Mesh(textGeometry, textMaterial);
  textPlane.position.set(0, 3.8, -54.87);
  monitorGroup.add(textPlane);

  scene.add(monitorGroup);
}

function createBallReturn() {
  // Ball return track on the left side of the approach
  createBox(0.45, 0.18, 12, 0x444444, -3.0, 0.12, 6, 40);

  // Raised side rails
  createBox(0.07, 0.25, 12, 0x222222, -3.25, 0.28, 6, 30);
  createBox(0.07, 0.25, 12, 0x222222, -2.75, 0.28, 6, 30);

  // Ball return opening / machine
  createBox(1.0, 0.7, 1.2, 0x222222, -3.0, 0.45, 12.2, 50);

  // Returned balls on the track
  function createReturnedBall(x, z, color) {
    const geometry = new THREE.SphereGeometry(0.32, 32, 32);
    const material = new THREE.MeshPhongMaterial({
      color: color,
      shininess: 100,
      specular: 0xffffff
    });

    const ball = new THREE.Mesh(geometry, material);
    ball.position.set(x, 0.55, z);
    ball.castShadow = true;
    ball.receiveShadow = true;
    scene.add(ball);
  }
0xc8a2c8
  createReturnedBall(-3.0, 6.9, 0xc8a2c8); // light purple
  createReturnedBall(-3.0, 5.3, 0x90ee90); // light green
  createReturnedBall(-3.0, 3.7, 0x87ceeb); // lilac blue
}

// Create all elements
createBowlingLane();
createBowlingPins();
createBowlingBall();

// bonus features
createOverheadMonitor();
createBallReturn();

// Set camera position for bowler's perspective
camera.position.set(0, 5, 12);

// Orbit controls
const controls = new OrbitControls(camera, renderer.domElement);
let isOrbitEnabled = true;

controls.target.set(0, 1, -25);
controls.update();

// Handle key events
function handleKeyDown(e) {
  if (e.key.toLowerCase() === "o") {
    isOrbitEnabled = !isOrbitEnabled;

    const orbitStatus = document.getElementById("orbit-status");
    if (orbitStatus) {
      orbitStatus.innerText = isOrbitEnabled ? "ON" : "OFF";
    }
  }
}

document.addEventListener('keydown', handleKeyDown);

// Animation function
function animate() {
  requestAnimationFrame(animate);

  // Update controls
  controls.enabled = isOrbitEnabled;
  controls.update();

  renderer.render(scene, camera);
}

window.addEventListener('resize', function () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
