import * as THREE from 'three';

/**
 * VIAJE GALÁCTICO 3D
 * Viaje a través de estrellas con supernova final en forma de corazón
 */

export class ViajeGalactico3D {
    constructor(escena) {
        this.escena = escena;
        this.mesh = new THREE.Group();
        this.camera = escena.getCamera();
        this.scene = escena.getScene();
        
        this.estrellas = [];
        this.particulas = [];
        this.viajando = false;
        this.velocidad = 0;
        this.tiempo = 0;
        this.callbackComplete = null;
        
        this.init();
    }

    init() {
        this.crearEstrellas();
        this.crearNebulosa();
        this.iniciarViaje();
    }

    crearEstrellas() {
        const geometria = new THREE.BufferGeometry();
        const cantidad = 8000;
        
        const posiciones = new Float32Array(cantidad * 3);
        const colores = new Float32Array(cantidad * 3);
        const tamaños = new Float32Array(cantidad);
        
        const color1 = new THREE.Color(0xffffff);
        const color2 = new THREE.Color(0xffb6c1);
        const color3 = new THREE.Color(0xe6e6fa);
        
        for (let i = 0; i < cantidad; i++) {
            // Posición esférica aleatoria
            const radio = 500 + Math.random() * 1500;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos((Math.random() * 2) - 1);
            
            posiciones[i * 3] = radio * Math.sin(phi) * Math.cos(theta);
            posiciones[i * 3 + 1] = radio * Math.sin(phi) * Math.sin(theta);
            posiciones[i * 3 + 2] = radio * Math.cos(phi);
            
            // Color aleatorio entre blanco, rosa y lavanda
            const colorChoice = Math.random();
            let color;
            if (colorChoice < 0.5) color = color1;
            else if (colorChoice < 0.8) color = color2;
            else color = color3;
            
            colores[i * 3] = color.r;
            colores[i * 3 + 1] = color.g;
            colores[i * 3 + 2] = color.b;
            
            tamaños[i] = Math.random() * 3 + 1;
        }
        
        geometria.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
        geometria.setAttribute('color', new THREE.BufferAttribute(colores, 3));
        geometria.setAttribute('size', new THREE.BufferAttribute(tamaños, 1));
        
        // Shader personalizado para estrellas con glow
        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                pixelRatio: { value: window.devicePixelRatio }
            },
            vertexShader: `
                attribute float size;
                varying vec3 vColor;
                uniform float time;
                
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    
                    // Efecto de movimiento hacia la cámara
                    float z = mvPosition.z;
                    float adjustedSize = size * (300.0 / -z);
                    
                    gl_PointSize = max(adjustedSize, 1.0);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                
                void main() {
                    // Crear círculo suave
                    vec2 coord = gl_PointCoord - vec2(0.5);
                    float dist = length(coord);
                    
                    if (dist > 0.5) discard;
                    
                    // Glow suave
                    float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
                    alpha = pow(alpha, 1.5);
                    
                    gl_FragColor = vec4(vColor, alpha);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        const sistemaEstrellas = new THREE.Points(geometria, material);
        this.mesh.add(sistemaEstrellas);
        this.sistemaEstrellas = sistemaEstrellas;
    }

    crearNebulosa() {
        // Nebulosa rosa en el fondo
        const geometria = new THREE.SphereGeometry(800, 32, 32);
        const material = new THREE.MeshBasicMaterial({
            color: 0xff69b4,
            transparent: true,
            opacity: 0.05,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending
        });
        
        const nebulosa = new THREE.Mesh(geometria, material);
        this.mesh.add(nebulosa);
    }

    iniciarViaje() {
        this.viajando = true;
        
        // Animar cámara
        const duracion = 8000; // 8 segundos de viaje
        
        // Aceleración
        let acelerando = true;
        const acelerar = setInterval(() => {
            if (acelerando && this.velocidad < 50) {
                this.velocidad += 0.5;
            } else {
                clearInterval(acelerar);
                acelerando = false;
                
                // Mantener velocidad
                setTimeout(() => {
                    this.decelerar();
                }, 2000);
            }
        }, 50);
    }

    decelerar() {
        const desacelerar = setInterval(() => {
            if (this.velocidad > 0.5) {
                this.velocidad *= 0.95;
            } else {
                this.velocidad = 0;
                clearInterval(desacelerar);
                this.crearSupernova();
            }
        }, 50);
    }

    crearSupernova() {
        // Crear explosión de partículas en forma de corazón
        const particulasCorazon = [];
        const cantidad = 3000;
        
        // Geometría de corazón matemático
        const geometria = new THREE.BufferGeometry();
        const posiciones = new Float32Array(cantidad * 3);
        const colores = new Float32Array(cantidad * 3);
        const velocidades = [];
        
        const colorRosa = new THREE.Color(0xff1493);
        const colorRosaClaro = new THREE.Color(0xff69b4);
        const colorBlanco = new THREE.Color(0xffffff);
        
        for (let i = 0; i < cantidad; i++) {
            // Fórmula de corazón 3D
            const t = Math.random() * Math.PI * 2;
            const s = Math.random() * Math.PI;
            const r = Math.random();
            
            // Corazón paramétrico
            const x = 16 * Math.pow(Math.sin(t), 3) * r;
            const y = (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) * r;
            const z = (Math.random() - 0.5) * 10 * r;
            
            posiciones[i * 3] = x * 2;
            posiciones[i * 3 + 1] = y * 2;
            posiciones[i * 3 + 2] = z * 2;
            
            // Color gradiente
            const colorMix = Math.random();
            let color;
            if (colorMix < 0.3) color = colorRosa;
            else if (colorMix < 0.7) color = colorRosaClaro;
            else color = colorBlanco;
            
            colores[i * 3] = color.r;
            colores[i * 3 + 1] = color.g;
            colores[i * 3 + 2] = color.b;
            
            // Velocidad de explosión radial
            const velocidad = 0.5 + Math.random() * 2;
            velocidades.push({
                x: x * velocidad * 0.01,
                y: y * velocidad * 0.01,
                z: z * velocidad * 0.01,
                rotacion: (Math.random() - 0.5) * 0.1
            });
        }
        
        geometria.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
        geometria.setAttribute('color', new THREE.BufferAttribute(colores, 3));
        
        const material = new THREE.PointsMaterial({
            size: 8,
            vertexColors: true,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            sizeAttenuation: true
        });
        
        const supernova = new THREE.Points(geometria, material);
        supernova.position.z = -100;
        this.mesh.add(supernova);
        
        // Animar explosión
        let escala = 0;
        let opacidad = 0;
        const animarSupernova = () => {
            if (escala < 3) {
                escala += 0.02;
                opacidad = Math.min(1, opacidad + 0.02);
                
                supernova.scale.setScalar(escala);
                material.opacity = opacidad;
                
                // Rotar
                supernova.rotation.y += 0.01;
                supernova.rotation.z += 0.005;
                
                requestAnimationFrame(animarSupernova);
            } else {
                // Mostrar texto final
                if (this.callbackComplete) this.callbackComplete();
            }
        };
        
        animarSupernova();
        this.supernova = supernova;
    }

    onComplete(callback) {
        this.callbackComplete = callback;
    }

    update() {
        this.tiempo += 0.01;
        
        if (this.viajando && this.velocidad > 0) {
            // Mover estrellas hacia la cámara
            const posiciones = this.sistemaEstrellas.geometry.attributes.position.array;
            
            for (let i = 0; i < posiciones.length; i += 3) {
                posiciones[i + 2] += this.velocidad;
                
                // Resetear si pasa la cámara
                if (posiciones[i + 2] > 500) {
                    posiciones[i + 2] = -1500;
                }
            }
            
            this.sistemaEstrellas.geometry.attributes.position.needsUpdate = true;
            
            // Rotar sistema de estrellas
            this.sistemaEstrellas.rotation.z += 0.001 * this.velocidad;
        }
        
        // Actualizar shader
        if (this.sistemaEstrellas.material.uniforms) {
            this.sistemaEstrellas.material.uniforms.time.value = this.tiempo;
        }
    }
}