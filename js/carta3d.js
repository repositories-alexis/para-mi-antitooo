/**
 * CONTROLADOR DE CARTA 3D
 * Maneja la apertura y animaciones de la carta
 */

export class Carta3D {
    constructor() {
        this.cartaEnrollada = document.getElementById('carta-enrollada-3d');
        this.cartaAbierta = document.getElementById('carta-abierta-3d');
        this.abierta = false;
    }

    abrir(callback) {
        if (this.abierta) return;
        this.abierta = true;

        // Animación de apertura 3D
        this.cartaEnrollada.classList.add('abriendo');
        
        // Sonido visual (shake)
        this.cartaEnrollada.style.animation = 'abrirCarta3d 1.5s forwards, shake 0.5s ease-in-out';
        
        setTimeout(() => {
            this.cartaEnrollada.classList.add('oculto');
            this.cartaAbierta.classList.remove('oculto');
            
            // Efecto de máquina de escribir
            this.efectoEscritura();
            
            if (callback) callback();
        }, 1500);
    }

    efectoEscritura() {
        const parrafos = document.querySelectorAll('.parrafo-3d');
        
        parrafos.forEach((parrafo, index) => {
            const texto = parrafo.textContent;
            parrafo.textContent = '';
            parrafo.style.opacity = '1';
            
            let i = 0;
            const velocidad = 30; // ms por caracter
            
            setTimeout(() => {
                const escribir = setInterval(() => {
                    if (i < texto.length) {
                        parrafo.textContent += texto.charAt(i);
                        i++;
                    } else {
                        clearInterval(escribir);
                    }
                }, velocidad);
            }, index * 1000); // Delay entre párrafos
        });
    }
}