import { Escena3D } from './escena3d.js';
import { CampoTulipanes3D } from './tulipanes3d.js';
import { Carta3D } from './carta3d.js';
import { ViajeGalactico3D } from './galaxia3d.js';

/**
 * CONTROLADOR PRINCIPAL
 * Orquesta todas las escenas 3D y transiciones
 */

class AppRomantica {
    constructor() {
        this.escena = new Escena3D();
        this.tulipanes = null;
        this.carta = new Carta3D();
        this.galaxia = null;
        
        this.pantallaActual = 'inicio';
        this.init();
    }

    init() {
        // Configurar eventos de UI
        this.setupEventos();
        
        // Iniciar loop de renderizado
        this.animate();
    }

    setupEventos() {
        // Botón inicial
        document.getElementById('corazon-btn').addEventListener('click', () => {
            this.irACampoTulipanes();
        });

        // Carta enrollada
        document.getElementById('carta-enrollada-3d').addEventListener('click', () => {
            this.carta.abrir(() => {
                // Callback cuando termina de abrir
                setTimeout(() => {
                    this.setupScrollDetection();
                }, 1000);
            });
        });

        // Botón "Tócame"
        document.getElementById('btn-tocame-3d').addEventListener('click', () => {
            this.iniciarViajeGalactico();
        });
    }

    irACampoTulipanes() {
        // Transición de pantalla
        document.getElementById('pantalla-inicio').classList.remove('activa');
        document.getElementById('pantalla-inicio').classList.add('oculto');
        
        // Iniciar escena 3D de tulipanes
        this.tulipanes = new CampoTulipanes3D(this.escena);
        this.escena.setEscena(this.tulipanes);
        
        // Mostrar carta después de que crezcan los tulipanes
        setTimeout(() => {
            document.getElementById('pantalla-carta').classList.add('activa');
        }, 3000);
        
        this.pantallaActual = 'tulipanes';
    }

    setupScrollDetection() {
        let scrollDetectado = false;
        
        const checkScroll = () => {
            if (scrollDetectado) return;
            
            const scrollY = window.scrollY || window.pageYOffset;
            const alturaMax = document.documentElement.scrollHeight - window.innerHeight;
            
            // Si scrollea más de 100px o llega al final
            if (scrollY > 100 || scrollY > alturaMax - 100) {
                scrollDetectado = true;
                this.mostrarBotonTocame();
                window.removeEventListener('scroll', checkScroll);
            }
        };
        
        window.addEventListener('scroll', checkScroll);
        
        // También detectar touch en móviles
        let touchStartY = 0;
        window.addEventListener('touchstart', (e) => {
            touchStartY = e.touches[0].clientY;
        });
        
        window.addEventListener('touchmove', (e) => {
            if (scrollDetectado) return;
            const touchY = e.touches[0].clientY;
            if (touchStartY - touchY > 50) { // Swipe up
                scrollDetectado = true;
                this.mostrarBotonTocame();
            }
        });
    }

    mostrarBotonTocame() {
        // Transición suave
        const cartaUI = document.getElementById('pantalla-carta');
        cartaUI.style.transition = 'opacity 1.5s ease, transform 1.5s ease';
        cartaUI.style.opacity = '0';
        cartaUI.style.transform = 'translateY(-50px)';
        
        setTimeout(() => {
            cartaUI.classList.remove('activa');
            cartaUI.classList.add('oculto');
            
            const tocame = document.getElementById('pantalla-tocame');
            tocame.classList.add('activa');
            
            // Animar entrada del botón
            const btn = document.getElementById('btn-tocame-3d');
            btn.style.animation = 'none';
            setTimeout(() => {
                btn.style.animation = 'flotarBoton 3s ease-in-out infinite';
            }, 100);
            
        }, 1500);
        
        this.pantallaActual = 'tocame';
    }

    iniciarViajeGalactico() {
        // Ocultar UI
        document.getElementById('pantalla-tocame').classList.remove('activa');
        document.getElementById('pantalla-tocame').classList.add('oculto');
        
        // Iniciar viaje galáctico
        this.galaxia = new ViajeGalactico3D(this.escena);
        this.escena.setEscena(this.galaxia);
        
        // Al finalizar el viaje, mostrar "Te Amo"
        this.galaxia.onComplete(() => {
            this.mostrarFinal();
        });
        
        this.pantallaActual = 'galaxia';
    }

    mostrarFinal() {
        const final = document.getElementById('pantalla-final');
        final.classList.add('activa');
        
        setTimeout(() => {
            document.getElementById('texto-final-3d').classList.add('visible');
        }, 500);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.escena.render();
    }
}

// Iniciar aplicación
document.addEventListener('DOMContentLoaded', () => {
    new AppRomantica();
});