/**
 * AVENTURA GLOBAL — script.js
 * JavaScript principal del sitio web
 *
 * Módulos:
 *  1. Inicialización
 *  2. Header con scroll
 *  3. Menú móvil (hamburguesa)
 *  4. Carrusel
 *  5. Modal de paquetes
 *  6. Galería / Lightbox
 *  7. Formulario de contacto
 *  8. IntersectionObserver (animaciones al hacer scroll)
 *  9. Footer: año actual
 */

/* ================================================================
   1. INICIALIZACIÓN
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initMobileMenu();
    initCarousel();
    initPaquetesModal();
    initLightbox();
    initContactForm();
    initScrollAnimations();
    initFooterYear();
});

/* ================================================================
   2. HEADER — cambio de estilo al hacer scroll
   ================================================================ */
function initHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const toggleScrolled = () => {
        header.classList.toggle('scrolled', window.scrollY > 60);
    };

    // Verificar estado inicial (por si ya está scrolleado)
    toggleScrolled();
    window.addEventListener('scroll', toggleScrolled, { passive: true });
}

/* ================================================================
   3. MENÚ MÓVIL (HAMBURGUESA)
   ================================================================ */
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = navMenu ? navMenu.querySelectorAll('.nav-link') : [];

    if (!hamburger || !navMenu) return;

    /** Abre o cierra el menú */
    const toggleMenu = (force) => {
        const isOpen = typeof force === 'boolean' ? force : !navMenu.classList.contains('active');
        navMenu.classList.toggle('active', isOpen);
        hamburger.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
        // Bloquear scroll del body mientras el menú esté abierto
        document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    hamburger.addEventListener('click', () => toggleMenu());

    // Cerrar al hacer clic en un enlace
    navLinks.forEach(link => {
        link.addEventListener('click', () => toggleMenu(false));
    });

    // Cerrar con Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navMenu.classList.contains('active')) {
            toggleMenu(false);
            hamburger.focus();
        }
    });

    // Cerrar si la ventana se agranda (vuelve a escritorio)
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
            toggleMenu(false);
        }
    });
}

/* ================================================================
   4. CARRUSEL
   ================================================================ */
function initCarousel() {
    const carousel = document.getElementById('carousel');
    if (!carousel) return;

    const track = document.getElementById('carousel-track');
    const slides = track ? track.querySelectorAll('.carousel-slide') : [];
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const dotsContainer = document.getElementById('carousel-dots');
    const dots = dotsContainer ? dotsContainer.querySelectorAll('.dot') : [];

    if (slides.length === 0) return;

    let currentIndex = 0;
    let autoplayTimer = null;
    const INTERVAL = 5000; // ms entre slides

    /** Mueve el carrusel al índice indicado */
    const goToSlide = (index) => {
        // Manejo de límites (circular)
        if (index >= slides.length) index = 0;
        if (index < 0) index = slides.length - 1;

        currentIndex = index;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;

        // Actualizar dots
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentIndex);
            dot.setAttribute('aria-selected', String(i === currentIndex));
        });
    };

    /** Inicia el autoplay */
    const startAutoplay = () => {
        stopAutoplay();
        autoplayTimer = setInterval(() => goToSlide(currentIndex + 1), INTERVAL);
    };

    /** Detiene el autoplay */
    const stopAutoplay = () => {
        if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
        }
    };

    // Botones prev / next
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            goToSlide(currentIndex - 1);
            stopAutoplay();
            startAutoplay(); // Reiniciar timer después de interacción manual
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            goToSlide(currentIndex + 1);
            stopAutoplay();
            startAutoplay();
        });
    }

    // Dots / indicadores
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const targetIndex = parseInt(dot.getAttribute('data-index'), 10);
            goToSlide(targetIndex);
            stopAutoplay();
            startAutoplay();
        });
    });

    // Pausa al pasar el cursor por encima
    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);

    // Soporte básico para swipe táctil
    let touchStartX = 0;
    let touchEndX = 0;

    carousel.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carousel.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            goToSlide(diff > 0 ? currentIndex + 1 : currentIndex - 1);
            stopAutoplay();
            startAutoplay();
        }
    }, { passive: true });

    // Teclado: flechas izquierda / derecha cuando el carrusel tiene foco
    carousel.setAttribute('tabindex', '0');
    carousel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { goToSlide(currentIndex - 1); stopAutoplay(); startAutoplay(); }
        if (e.key === 'ArrowRight') { goToSlide(currentIndex + 1); stopAutoplay(); startAutoplay(); }
    });

    // Inicializar en el primer slide y arrancar autoplay
    goToSlide(0);
    startAutoplay();
}

/* ================================================================
   5. MODAL DE PAQUETES
   ================================================================ */
function initPaquetesModal() {
    // Botones que abren modales
    const openBtns = document.querySelectorAll('[data-modal]');
    // Todos los modales de paquetes
    const modals = document.querySelectorAll('.modal');

    if (openBtns.length === 0) return;

    let activeModal = null;
    let lastFocused = null; // Para restaurar el foco al cerrar

    /** Abre un modal */
    const openModal = (modal) => {
        if (!modal) return;
        activeModal = modal;
        modal.hidden = false;
        // Forzar reflow para que la transición CSS funcione
        modal.offsetHeight;
        document.body.style.overflow = 'hidden';
        // Mover foco al botón de cerrar
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) closeBtn.focus();
    };

    /** Cierra el modal activo */
    const closeModal = (modal) => {
        if (!modal) return;
        modal.hidden = true;
        document.body.style.overflow = '';
        activeModal = null;
        if (lastFocused) lastFocused.focus();
    };

    // Abrir modal al clic en botón
    openBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            lastFocused = btn;
            const modalId = btn.getAttribute('data-modal');
            const target = document.getElementById(modalId);
            openModal(target);
        });
    });

    // Cerrar por botón interno, overlay, o Escape
    modals.forEach(modal => {
        const closeBtn = modal.querySelector('.modal-close');
        const overlay = modal.querySelector('.modal-overlay');

        if (closeBtn) closeBtn.addEventListener('click', () => closeModal(modal));
        if (overlay) overlay.addEventListener('click', () => closeModal(modal));

        // Cerrar el CTA del modal también cierra el modal (y navega al contacto)
        const ctaBtn = modal.querySelector('.modal-cta');
        if (ctaBtn) ctaBtn.addEventListener('click', () => closeModal(modal));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && activeModal) {
            closeModal(activeModal);
        }
    });

    // Trampa de foco: evitar que el foco salga del modal
    document.addEventListener('focusin', (e) => {
        if (activeModal && !activeModal.contains(e.target)) {
            const firstFocusable = activeModal.querySelector('button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (firstFocusable) firstFocusable.focus();
        }
    });
}

/* ================================================================
   6. GALERÍA / LIGHTBOX
   ================================================================ */
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    const overlay = lightbox.querySelector('.lightbox-overlay');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCap = document.getElementById('lightbox-caption');
    const galleryBtns = document.querySelectorAll('.gallery-btn');

    if (galleryBtns.length === 0) return;

    let lastFocused = null;

    /** Abre el lightbox con la imagen indicada */
    const openLightbox = (src, alt, caption) => {
        lightboxImg.src = src;
        lightboxImg.alt = alt || '';
        lightboxCap.textContent = caption || '';
        lightbox.hidden = false;
        lightbox.offsetHeight; // reflow para transición
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
    };

    /** Cierra el lightbox */
    const closeLightbox = () => {
        lightbox.hidden = true;
        document.body.style.overflow = '';
        // Limpiar src con delay para evitar parpadeo
        setTimeout(() => {
            lightboxImg.src = '';
            lightboxImg.alt = '';
        }, 300);
        if (lastFocused) lastFocused.focus();
    };

    // Clic en cada miniatura de la galería
    galleryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            lastFocused = btn;
            const src = btn.getAttribute('data-src');
            const caption = btn.getAttribute('data-caption');
            const alt = btn.querySelector('img')?.alt || caption;
            if (src) openLightbox(src, alt, caption);
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (overlay) overlay.addEventListener('click', closeLightbox);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !lightbox.hidden) {
            closeLightbox();
        }
    });
}

/* ================================================================
   7. FORMULARIO DE CONTACTO
   ================================================================ */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const success = document.getElementById('form-success');
    const submitBtn = document.getElementById('form-submit');

    if (!form) return;

    /** Muestra un error en un campo */
    const showError = (fieldId, errorId, message) => {
        const field = document.getElementById(fieldId);
        const error = document.getElementById(errorId);
        if (field) field.classList.add('error');
        if (error) error.textContent = message;
    };

    /** Limpia el error de un campo */
    const clearError = (fieldId, errorId) => {
        const field = document.getElementById(fieldId);
        const error = document.getElementById(errorId);
        if (field) field.classList.remove('error');
        if (error) error.textContent = '';
    };

    /** Valida todos los campos y devuelve true si son válidos */
    const validateForm = () => {
        let isValid = true;

        // Nombre
        const nombre = document.getElementById('nombre');
        clearError('nombre', 'nombre-error');
        if (!nombre || nombre.value.trim().length < 2) {
            showError('nombre', 'nombre-error', 'Por favor ingresa tu nombre completo (mínimo 2 caracteres).');
            isValid = false;
        }

        // Correo
        const email = document.getElementById('email');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        clearError('email', 'email-error');
        if (!email || !emailRegex.test(email.value.trim())) {
            showError('email', 'email-error', 'Por favor ingresa un correo electrónico válido.');
            isValid = false;
        }

        // Destino
        const destino = document.getElementById('destino');
        clearError('destino', 'destino-error');
        if (!destino || !destino.value) {
            showError('destino', 'destino-error', 'Por favor selecciona un destino de interés.');
            isValid = false;
        }

        // Mensaje
        const mensaje = document.getElementById('mensaje');
        clearError('mensaje', 'mensaje-error');
        if (!mensaje || mensaje.value.trim().length < 10) {
            showError('mensaje', 'mensaje-error', 'Por favor escribe un mensaje (mínimo 10 caracteres).');
            isValid = false;
        }

        return isValid;
    };

    // Limpiar errores en tiempo real al escribir
    const liveValidateFields = ['nombre', 'email', 'destino', 'mensaje'];
    liveValidateFields.forEach(id => {
        const field = document.getElementById(id);
        if (field) {
            field.addEventListener('input', () => clearError(id, `${id}-error`));
            field.addEventListener('change', () => clearError(id, `${id}-error`));
        }
    });

    // Envío del formulario
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // Nunca recargar la página

        if (!validateForm()) return;

        // Simular envío con estado de carga
        if (submitBtn) {
            const btnText = submitBtn.querySelector('.btn-text');
            if (btnText) btnText.textContent = 'Enviando...';
            submitBtn.disabled = true;
        }

        // Simular latencia de red (500ms)
        setTimeout(() => {
            form.reset();
            if (success) {
                success.hidden = false;
                success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
            if (submitBtn) {
                submitBtn.disabled = false;
                const btnText = submitBtn.querySelector('.btn-text');
                if (btnText) btnText.textContent = 'Enviar Mensaje';
            }

            // Ocultar mensaje de éxito después de 8 segundos
            setTimeout(() => {
                if (success) success.hidden = true;
            }, 8000);
        }, 500);
    });
}

/* ================================================================
   8. INTERSECTION OBSERVER — Animaciones al hacer scroll
   ================================================================ */
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.fade-in-up');

    if (animatedElements.length === 0) return;

    // Si el navegador no soporta IntersectionObserver (muy raro), hacerlos visibles de inmediato
    if (!('IntersectionObserver' in window)) {
        animatedElements.forEach(el => el.classList.add('visible'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // Una vez que es visible, dejar de observarlo
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12,        // Se activa cuando el 12% del elemento es visible
            rootMargin: '0px 0px -40px 0px' // Área de activación ligeramente más pequeña que el viewport
        }
    );

    animatedElements.forEach(el => observer.observe(el));
}

/* ================================================================
   9. FOOTER — Año actual automático
   ================================================================ */
function initFooterYear() {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
}
