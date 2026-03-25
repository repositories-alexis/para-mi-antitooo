import * as THREE from 'three';

/**
 * CAMPO DE TULIPANES 3D
 * Genera un prado tridimensional con tulipanes animados
 */

export class CampoTulipanes3D {
    constructor(escena) {
        this.escena = escena;
        this.mesh = new THREE.Group();
        this.tulipanes = [];
        this.tiempo = 0;
        
        this.init();
    }

    init() {
        this.crearCielo();
        this.crearSol();
        this.crearNubes();
        this.crearPrado();
        this.crearTulipanes();
        this.animarEntrada();
    }

    crearCielo() {
        // Gradiente de cielo con shader
        const vertexShader = `
            varying vec3 vWorldPosition;
            void main() {
                vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                vWorldPosition = worldPosition.xyz;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `;

        const fragmentShader = `
            uniform vec3 topColor;
            uniform vec3 bottomColor;
            uniform float offset;
            uniform float exponent;
            varying vec3 vWorldPosition;
            
            void main() {
                float h = normalize(vWorldPosition + offset).y;
                gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
            }
        `;

        const uniforms = {
            topColor: { value: new THREE.Color(0x87CEEB) },
            bottomColor: { value: new THREE.Color(0xE0F6FF) },
            offset: { value: 400 },
            exponent: { value: 0.6 }
        };

        const skyGeo = new THREE.SphereGeometry(1000, 32, 15);
        const skyMat = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms,
            side: THREE.BackSide
        });

        const sky = new THREE.Mesh(skyGeo, skyMat);
        this.mesh.add(sky);
    }

    crearSol() {
        const solGroup = new THREE.Group();
        
        // Geometría del sol
        const solGeo = new THREE.SphereGeometry(15, 32, 32);
        const solMat = new THREE.MeshBasicMaterial({
            color: 0xFFD700,
            emissive: 0xFFA500,
            emissiveIntensity: 0.5
        });
        const sol = new THREE.Mesh(solGeo, solMat);
        
        // Glow del sol
        const glowGeo = new THREE.SphereGeometry(25, 32, 32);
        const glowMat = new THREE.MeshBasicMaterial({
            color: 0xFFD700,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide
        });
        const glow = new THREE.Mesh(glowGeo, glowMat);
        
        solGroup.add(sol);
        solGroup.add(glow);
        solGroup.position.set(80, 60, -100);
        
        this.mesh.add(solGroup);
        this.sol = solGroup;
    }

    crearNubes() {
        this.nubes = [];
        
        for (let i = 0; i < 8; i++) {
            const nube = this.crearNubeIndividual();
            nube.position.set(
                (Math.random() - 0.5) * 200,
                30 + Math.random() * 20,
                -50 - Math.random() * 100
            );
            nube.userData = {
                velocidad: 0.02 + Math.random() * 0.03,
                limite: 150
            };
            this.mesh.add(nube);
            this.nubes.push(nube);
        }
    }

    crearNubeIndividual() {
        const nubeGroup = new THREE.Group();
        const geometria = new THREE.SphereGeometry(1, 16, 16);
        const material = new THREE.MeshLambertMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });

        // Crear pompas de nube
        const pompas = 5 + Math.floor(Math.random() * 5);
        for (let i = 0; i < pompas; i++) {
            const pompa = new THREE.Mesh(geometria, material);
            pompa.position.set(
                (Math.random() - 0.5) * 8,
                (Math.random() - 0.5) * 3,
                (Math.random() - 0.5) * 4
            );
            pompa.scale.setScalar(2 + Math.random() * 3);
            nubeGroup.add(pompa);
        }

        return nubeGroup;
    }

    crearPrado() {
        // Terreno ondulado
        const geometria = new THREE.PlaneGeometry(300, 300, 64, 64);
        
        // Ondulaciones del terreno
        const posiciones = geometria.attributes.position;
        for (let i = 0; i < posiciones.count; i++) {
            const x = posiciones.getX(i);
            const y = posiciones.getY(i);
            const z = Math.sin(x * 0.05) * 2 + Math.cos(y * 0.05) * 2 + Math.random() * 0.5;
            posiciones.setZ(i, z);
        }
        geometria.computeVertexNormals();

        const material = new THREE.MeshStandardMaterial({
            color: 0x4a7c4e,
            roughness: 0.8,
            metalness: 0.1,
            side: THREE.DoubleSide
        });

        const prado = new THREE.Mesh(geometria, material);
        prado.rotation.x = -Math.PI / 2;
        prado.position.y = -5;
        prado.receiveShadow = true;
        
        this.mesh.add(prado);
        this.prado = prado;
    }

    crearTulipanes() {
        const colores = [
            0xFF69B4, // Hot pink
            0xFFB6C1, // Light pink
            0xFF1493, // Deep pink
            0xDB7093, // Pale violet red
            0xC71585, // Medium violet red
            0xFF91A4  // Salmon pink
        ];

        for (let i = 0; i < 150; i++) {
            const tulipan = this.crearTulipanIndividual(colores);
            
            // Posición aleatoria en el prado
            const x = (Math.random() - 0.5) * 150;
            const z = (Math.random() - 0.5) * 100 - 10;
            const y = -5 + Math.sin(x * 0.05) * 2 + Math.cos(z * 0.05) * 2;
            
            tulipan.position.set(x, y, z);
            
            // Escala variable para profundidad
            const escala = 0.5 + Math.random() * 0.8;
            tulipan.scale.setScalar(escala);
            
            // Datos para animación
            tulipan.userData = {
                fase: Math.random() * Math.PI * 2,
                velocidad: 0.5 + Math.random() * 0.5,
                alturaBase: y,
                escalaBase: escala,
                crecido: false
            };
            
            // Inicialmente invisible para animación de entrada
            tulipan.scale.setScalar(0);
            
            this.mesh.add(tulipan);
            this.tulipanes.push(tulipan);
        }
    }

    crearTulipanIndividual(colores) {
        const grupo = new THREE.Group();
        
        const color = colores[Math.floor(Math.random() * colores.length)];
        
        // Tallo curvado
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0.1, 1, 0),
            new THREE.Vector3(-0.1, 2, 0),
            new THREE.Vector3(0, 3, 0)
        ]);
        
        const talloGeo = new THREE.TubeGeometry(curve, 20, 0.05, 8, false);
        const talloMat = new THREE.MeshStandardMaterial({
            color: 0x228B22,
            roughness: 0.6
        });
        const tallo = new THREE.Mesh(talloGeo, talloMat);
        tallo.castShadow = true;
        grupo.add(tallo);
        
        // Hojas
        for (let i = 0; i < 2; i++) {
            const hojaGeo = new THREE.SphereGeometry(0.3, 16, 16);
            hojaGeo.scale(1, 3, 0.2);
            const hojaMat = new THREE.MeshStandardMaterial({
                color: 0x32CD32,
                roughness: 0.6,
                side: THREE.DoubleSide
            });
            const hoja = new THREE.Mesh(hojaGeo, hojaMat);
            hoja.position.set(i === 0 ? 0.3 : -0.3, 0.8, 0);
            hoja.rotation.z = i === 0 ? -0.5 : 0.5;
            hoja.rotation.y = Math.random() * Math.PI;
            grupo.add(hoja);
        }
        
        // Flor (tulipán) - Modelo 3D realista
        const florGroup = new THREE.Group();
        florGroup.position.y = 3;
        
        // Pétalos del tulipán
        const petalGeo = new THREE.SphereGeometry(0.4, 16, 16);
        petalGeo.scale(0.8, 1.5, 0.5);
        
        const petalMat = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.4,
            metalness: 0.1,
            emissive: color,
            emissiveIntensity: 0.1
        });
        
        // 6 pétalos en forma de tulipán
        for (let i = 0; i < 6; i++) {
            const petalo = new THREE.Mesh(petalGeo, petalMat);
            const angulo = (i / 6) * Math.PI * 2;
            const radio = i < 3 ? 0.2 : 0.35;
            const inclinacion = i < 3 ? 0.3 : 0.6;
            
            petalo.position.set(
                Math.cos(angulo) * radio,
                i < 3 ? 0.2 : 0,
                Math.sin(angulo) * radio
            );
            petalo.rotation.x = inclinacion;
            petalo.rotation.y = angulo;
            petalo.rotation.z = (Math.random() - 0.5) * 0.2;
            
            florGroup.add(petalo);
        }
        
        // Interior de la flor
        const centroGeo = new THREE.SphereGeometry(0.15, 16, 16);
        const centroMat = new THREE.MeshStandardMaterial({
            color: 0xFFD700,
            emissive: 0xFFD700,
            emissiveIntensity: 0.3
        });
        const centro = new THREE.Mesh(centroGeo, centroMat);
        centro.position.y = 0.1;
        florGroup.add(centro);
        
        grupo.add(florGroup);
        grupo.userData.flor = florGroup;
        
        return grupo;
    }

    animarEntrada() {
        // Animar entrada de tulipanes creciendo desde el suelo
        this.tulipanes.forEach((tulipan, index) => {
            setTimeout(() => {
                const userData = tulipan.userData;
                const escalaFinal = userData.escalaBase;
                
                // Animación de crecimiento
                let progreso = 0;
                const crecer = () => {
                    progreso += 0.02;
                    if (progreso <= 1) {
                        const ease = 1 - Math.pow(1 - progreso, 3); // Ease out cubic
                        tulipan.scale.setScalar(escalaFinal * ease);
                        tulipan.position.y = userData.alturaBase * ease;
                        requestAnimationFrame(crecer);
                    } else {
                        userData.crecido = true;
                    }
                };
                crecer();
            }, index * 30); // Staggered animation
        });
    }

    update() {
        this.tiempo += 0.01;
        
        // Animar nubes
        this.nubes.forEach(nube => {
            nube.position.x += nube.userData.velocidad;
            if (nube.position.x > nube.userData.limite) {
                nube.position.x = -nube.userData.limite;
            }
        });
        
        // Animar tulipanes (viento)
        this.tulipanes.forEach(tulipan => {
            if (tulipan.userData.crecido) {
                const viento = Math.sin(this.tiempo * tulipan.userData.velocidad + tulipan.userData.fase) * 0.1;
                tulipan.rotation.z = viento;
                tulipan.rotation.x = Math.cos(this.tiempo * 0.5 + tulipan.userData.fase) * 0.05;
            }
        });
        
        // Animar sol (pulso suave)
        if (this.sol) {
            const escala = 1 + Math.sin(this.tiempo * 2) * 0.02;
            this.sol.scale.setScalar(escala);
        }
    }
}