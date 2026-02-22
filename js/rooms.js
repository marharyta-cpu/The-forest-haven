document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const overlay = document.getElementById('v-transition-overlay');

    // 1. Логіка завантаження сторінки
    if (overlay) {
        setTimeout(() => {
            overlay.classList.remove('v-active');
        }, 100);
    }

    setTimeout(() => {
        body.classList.add('is-loaded');
    }, 300);

    // 2. Анімація появи карток номерів (Intersection Observer)
    const observerOptions = {
        threshold: 0.15, // Спрацює, коли 15% секції з'явиться в полі зору
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const section = entry.target;
                const image = section.querySelector('.v-room-image');
                const card = section.querySelector('.v-room-info-card');
                
                // Додаємо клас появи
                if (image) image.classList.add('v-appear');
                
                // Картка з'являється з невеликою затримкою після фото
                if (card) {
                    setTimeout(() => {
                        card.classList.add('v-appear');
                    }, 400);
                }
                
                // Вимикаємо спостереження після активації анімації
                revealObserver.unobserve(section);
            }
        });
    }, observerOptions);

    // Запускаємо спостерігач для кожної секції номера
    document.querySelectorAll('.v-room-section').forEach(section => {
        revealObserver.observe(section);
    });

    // 3. Паралакс ефект для зображень (рух при скролі)
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        
        document.querySelectorAll('.v-room-image img').forEach(img => {
            const parentSection = img.closest('.v-room-section');
            const sectionOffset = parentSection.offsetTop;
            const distance = scrolled - sectionOffset;
            
            // Якщо секція в межах видимості, рухаємо фото всередині контейнера
            if (Math.abs(distance) < window.innerHeight) {
                const yPos = distance * 0.08; // Коефіцієнт швидкості (0.08)
                img.style.transform = `translateY(${yPos}px) scale(1.1)`;
            }
        });
    });
});

// Функція для переходу на інші сторінки (без змін)
function navigateToPage(url) {
    const overlay = document.getElementById('v-transition-overlay');
    if (overlay) {
        overlay.classList.add('v-active');
        setTimeout(() => {
            window.location.href = url;
        }, 800);
    } else {
        window.location.href = url;
    }
}

// Функція меню (додай свою логіку відкриття/закриття)
function toggleMenu() {
    const menu = document.getElementById('full-menu');
    if (menu) {
        menu.classList.toggle('is-open');
        document.body.classList.toggle('menu-open');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const appearBlock = document.querySelector('.v-appear-block');
    const parallaxImg = document.querySelector('.v-parallax-img');

    window.addEventListener('scroll', () => {
        // 1. Логіка появи при скролі
        const triggerBottom = window.innerHeight * 0.8;
        const blockTop = appearBlock.getBoundingClientRect().top;

        if (blockTop < triggerBottom) {
            appearBlock.classList.add('is-visible');
        }

        // 2. Логіка паралаксу для малого фото
        if (parallaxImg) {
            const rect = parallaxImg.parentElement.getBoundingClientRect();
            // Якщо фото в зоні видимості
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                // Розраховуємо зсув (чим більше ділимо, тим повільніше рух)
                const shift = (window.innerHeight / 2 - rect.top) * 0.1;
                parallaxImg.style.transform = `translateY(${shift}px) scale(1.1)`;
            }
        }
    });
});

let currentIdx = 0;
const slides = document.querySelectorAll('.v-gallery-slide');
const totalSlides = slides.length;

function updateGallery() {
    const track = document.getElementById('galleryTrack');
    const counterDisplay = document.getElementById('currentSlide');
    
    // Зсуваємо трек (ширина слайда 800px)
    const offset = currentIdx * 800;
    track.style.transform = `translateX(-${offset}px)`;
    
    // Оновлюємо класи активності
    slides.forEach((slide, index) => {
        slide.classList.toggle('is-active', index === currentIdx);
    });

    // Оновлюємо лічильник
    if (counterDisplay) counterDisplay.innerText = currentIdx + 1;
}

function moveSlide(direction) {
    currentIdx += direction;
    
    if (currentIdx >= totalSlides) currentIdx = 0;
    if (currentIdx < 0) currentIdx = totalSlides - 1;
    
    updateGallery();
}

// Ініціалізація
document.addEventListener('DOMContentLoaded', updateGallery);