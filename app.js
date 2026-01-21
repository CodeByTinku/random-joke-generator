// --- Three.js Background Animation ---

// 1. Scene Setup
const scene = new THREE.Scene();
// Add a subtle fog for depth
scene.fog = new THREE.FogExp2(0x111111, 0.002);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.getElementById('canvas-container').appendChild(renderer.domElement);

// 2. Create Objects (Particles)
const geometry = new THREE.BufferGeometry();
const particlesCount = 2000;

const posArray = new Float32Array(particlesCount * 3);

for(let i = 0; i < particlesCount * 3; i++) {
    // Spread particles in a wide area
    posArray[i] = (Math.random() - 0.5) * 15; 
}

geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

// Create a cool material for particles
const material = new THREE.PointsMaterial({
    size: 0.02,
    color: 0x00ffff, // Teal/Cyan color to match button
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
});

const particlesMesh = new THREE.Points(geometry, material);
scene.add(particlesMesh);

// Add a secondary floating shape - A Torus Knot
const torusGeometry = new THREE.TorusKnotGeometry( 3, 1, 100, 16 );
const torusMaterial = new THREE.MeshBasicMaterial( { 
    color: 0x6b46c1, // Purple to match gradient
    wireframe: true,
    transparent: true,
    opacity: 0.1
} );
const torusKnot = new THREE.Mesh( torusGeometry, torusMaterial );
torusKnot.position.z = -5;
scene.add( torusKnot );

camera.position.z = 5;

// 3. Mouse Interaction (Optional Parallax)
let mouseX = 0;
let mouseY = 0;

document.addEventListener('mousemove', (event) => {
    mouseX = event.clientX - window.innerWidth / 2;
    mouseY = event.clientY - window.innerHeight / 2;
});

// 4. Animation Loop
const clock = new THREE.Clock();

function animate() {
    const elapsedTime = clock.getElapsedTime();

    // Rotate the entire particle system slowly
    particlesMesh.rotation.y = elapsedTime * 0.05;
    particlesMesh.rotation.x = elapsedTime * 0.02;

    // Rotate the background torus
    torusKnot.rotation.x = elapsedTime * 0.1;
    torusKnot.rotation.y = elapsedTime * 0.15;

    // Gentle camera movement based on mouse
    camera.position.x += (mouseX * 0.001 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 0.001 - camera.position.y) * 0.05;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

animate();

// Handle Window Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});


// --- Joke Generator Logic ---

const getJokeBtn = document.getElementById('get-joke-btn');
const jokeContainer = document.getElementById('joke-container');
const jokeSetup = document.getElementById('joke-setup');
const jokeDelivery = document.getElementById('joke-delivery');
const loader = document.getElementById('loader');

const JOKE_API_URL = 'https://official-joke-api.appspot.com/random_joke';

async function fetchJoke() {
    // 1. Show Loader / Clear previous text
    jokeSetup.classList.add('hidden');
    jokeDelivery.classList.add('hidden');
    loader.classList.remove('hidden');
    getJokeBtn.disabled = true;
    getJokeBtn.classList.add('opacity-50', 'cursor-not-allowed');

    try {
        // 2. Fetch data
        const response = await fetch(JOKE_API_URL);
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();

        // 3. Update UI
        displayJoke(data);

    } catch (error) {
        console.error('Error fetching joke:', error);
        jokeSetup.innerText = "Oops! Couldn't find a joke right now.";
        jokeSetup.classList.remove('hidden');
        jokeDelivery.classList.add('hidden');
    } finally {
        // 4. Hide Loader & Re-enable button
        loader.classList.add('hidden');
        getJokeBtn.disabled = false;
        getJokeBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    }
}

function displayJoke(joke) {
    // Reset texts
    jokeSetup.innerText = joke.setup;
    jokeDelivery.innerText = joke.punchline;

    // Smooth reveal
    jokeSetup.classList.remove('hidden');
    
    // Animate punchline appearance after a short delay for comedic timing
    setTimeout(() => {
        jokeDelivery.classList.remove('hidden');
        // Simple animation trigger (optional, Tailwind handles fade/transition if classes toggled)
        jokeDelivery.classList.add('animate-pulse');
        setTimeout(() => jokeDelivery.classList.remove('animate-pulse'), 1000);
    }, 1500); // 1.5s delay for punchline
}

// Add Event Listener
getJokeBtn.addEventListener('click', fetchJoke);

// Initial Load (Optional: Load a joke on start, or leave welcome message)
// fetchJoke();
