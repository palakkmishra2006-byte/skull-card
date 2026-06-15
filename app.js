function init() {
    const canvas = document.getElementById('skull-canvas');
    
    scene = new THREE.Scene();
    
    // 1. Adjusted camera field of view and position to frame the skull perfectly
    camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 3); 

    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
// --- Custom GLSL Shaders ---

// Vertex Shader: Passes coordinates and computes vertex positioning
const vertskull = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewPosition = -mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
    }
`;

// Fragment Shader: Handles the shifting electric pink texture and bright cyan eyes
const fragskull = `
    uniform float time;
    uniform vec3 color1;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewPosition;

    void main() {
        // Fresnel glow effect calculation for the silhouette edges
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.5);

        // Procedural plasma noise for the shifting skull contours
        float wave = sin(vViewPosition.y * 4.0 + time * 3.0) * cos(vViewPosition.x * 4.0 + time * 2.0);
        
        // Base pink/purple electric color mapped to geometry edges
        vec3 baseNeonPink = color1 * (fresnel * 1.8 + 0.2);
        baseNeonPink += vec3(0.5, 0.0, 0.5) * wave * 0.4;

        // Force pure neon cyan/blue into the eye holes using position thresholds
        float isLeftEye = smoothstep(0.12, 0.0, length(vUv - vec2(0.38, 0.62)));
        float isRightEye = smoothstep(0.12, 0.0, length(vUv - vec2(0.62, 0.62)));
        vec3 cyanGlow = vec3(0.0, 1.0, 1.0) * (isLeftEye + isRightEye) * 2.0;

        // Combine the skull color and the glowing sockets
        vec3 finalOutput = baseNeonPink + cyanGlow;

        gl_FragColor = vec4(finalOutput, 1.0);
    }
`;

// --- Three.js Engine Setup ---

let scene, camera, renderer, skullMaterial, skullGroup;
const options = {
    color1: [0.93, 0.05, 1.0] // Normalizing #bc13fe into RGB vector format
};

function init() {
    const canvas = document.getElementById('skull-canvas');
    
    scene = new THREE.Scene();
    
    camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.z = 6;

    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);

    // Initialize custom shaders
    loadSkullMaterial();

    // Procedural Assembly of a 3D Skull Structure
    skullGroup = new THREE.Group();

    // 1. Cranium (Main Head Sphere)
    const headGeo = new THREE.SphereGeometry(1.4, 32, 32);
    const head = new THREE.Mesh(headGeo, skullMaterial);
    skullGroup.add(head);

    // 2. Jaw/Mouth Area
    const jawGeo = new THREE.BoxGeometry(1.1, 1.0, 1.1);
    const jaw = new THREE.Mesh(jawGeo, skullMaterial);
    jaw.position.set(0, -1.0, 0.3);
    skullGroup.add(jaw);

    // 3. Left Cheekbone Structure
    const leftCheek = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), skullMaterial);
    leftCheek.position.set(-1.0, -0.5, 0.6);
    skullGroup.add(leftCheek);

    // 4. Right Cheekbone Structure
    const rightCheek = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), skullMaterial);
    rightCheek.position.set(1.0, -0.5, 0.6);
    skullGroup.add(rightCheek);

    scene.add(skullGroup);

    // Run listeners and core loops
    setupCardInteractivity();
    animate();
}

function loadSkullMaterial() {
    skullMaterial = new THREE.ShaderMaterial({
        uniforms: {
            time: { value: 0.0 },
            color1: { value: new THREE.Vector3(...options.color1) },
            resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
        },
        vertexShader: vertskull,
        fragmentShader: fragskull,
        transparent: true
    });
}

// Interactive 3D Card Tilting Effect
function setupCardInteractivity() {
    const card = document.querySelector('.card');
    
    document.addEventListener('mousemove', (e) => {
        const xAxis = (window.innerWidth / 2 - e.clientX) / 15;
        const yAxis = (window.innerHeight / 2 - e.clientY) / 15;
        card.style.transform = `rotateY(${-xAxis}deg) rotateX(${yAxis}deg)`;
    });

    // Reset rotation smoothly when mouse leaves window
    document.addEventListener('mouseleave', () => {
        card.style.transform = `rotateY(0deg) rotateX(0deg)`;
    });
}

// Continuous Render and Uniform Updates Loop
function animate() {
    requestAnimationFrame(animate);
    
    const elapsedTime = performance.now() * 0.001;
    
    if (skullMaterial) {
        skullMaterial.uniforms.time.value = elapsedTime;
    }
    
    if (skullGroup) {
        // Subtle constant rotation animation
        skullGroup.rotation.y = Math.sin(elapsedTime * 0.5) * 0.3;
        skullGroup.rotation.x = Math.cos(elapsedTime * 0.3) * 0.1;
    }

    renderer.render(scene, camera);
}

// Window Resize Handler
window.addEventListener('resize', () => {
    const canvas = document.getElementById('skull-canvas');
    if (!canvas) return;

    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
});

// Fire script
init();