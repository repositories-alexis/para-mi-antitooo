import * as THREE from 'three';

/**
 * MOTOR 3D BASE
 * Configura renderer, cámara y luces
 */

export class Escena3D {
    constructor() {
        this.canvas = document.getElementById('canvas-3d');
        this.escenaActual = null;
        
        this.init();
    }

    init() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x000000, 0.002);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            60, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            2000
        );
        this.camera.position.set(0, 5, 10);
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        
        // Luces
        this.setupLuces();
        
        // Resize handler
        window.addEventListener('resize', () => this.onResize());
    }

    setupLuces() {
        // Luz ambiental suave
        this.ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(this.ambientLight);
        
        // Luz direccional (sol)
        this.sunLight = new THREE.DirectionalLight(0xfff0dd, 1.5);
        this.sunLight.position.set(50, 100, 50);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 500;
        this.sunLight.shadow.camera.left = -100;
        this.sunLight.shadow.camera.right = 100;
        this.sunLight.shadow.camera.top = 100;
        this.sunLight.shadow.camera.bottom = -100;
        this.scene.add(this.sunLight);
        
        // Luz de relleno rosa
        this.fillLight = new THREE.PointLight(0xff69b4, 0.5, 100);
        this.fillLight.position.set(-20, 10, -20);
        this.scene.add(this.fillLight);
    }

    setEscena(escena) {
        // Limpiar escena anterior
        while(this.scene.children.length > 0){ 
            this.scene.remove(this.scene.children[0]); 
        }
        
        // Restaurar luces
        this.setupLuces();
        
        // Agregar nueva escena
        this.escenaActual = escena;
        if (escena && escena.mesh) {
            this.scene.add(escena.mesh);
        }
    }

    onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    render() {
        if (this.escenaActual && this.escenaActual.update) {
            this.escenaActual.update();
        }
        
        this.renderer.render(this.scene, this.camera);
    }

    getCamera() {
        return this.camera;
    }

    getScene() {
        return this.scene;
    }
}