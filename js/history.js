// Функція, яку викликає кнопка "Закрити" через onclick в HTML
function toggleMenu() {
    const menu = document.getElementById('full-menu');
    const trigger = document.querySelector('.v-menu-trigger');
    
    if (menu) {
        const isOpen = menu.classList.contains('is-open');
        
        if (!isOpen) {
            menu.classList.add('is-open');
            if (trigger) trigger.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else {
            menu.classList.remove('is-open');
            if (trigger) trigger.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // 1. Анімація Hero при завантаженні
    const hero = document.querySelector('.history-hero');
    if (hero) {
        setTimeout(() => hero.classList.add('loaded'), 100);
    }

    // 2. Прив'язка кнопки "МЕНЮ" до тієї ж функції
    const trigger = document.querySelector('.v-menu-trigger');
    if (trigger) {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            toggleMenu();
        });
    }

    // 3. Плавна поява сторінки (Overlay)
    const overlay = document.getElementById('v-transition-overlay');
    if (overlay) {
        overlay.classList.add('v-active'); 
        setTimeout(() => {
            overlay.classList.remove('v-active');
        }, 100);
    }

    // 4. Поява тексту при скролі
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.2 });

    document.querySelectorAll('.fade-up').forEach(el => revealObserver.observe(el));
});

// 5. Дані та функція для зміни фото в меню
const menuData = {
    rooms: { title: "Номери", category: "{ВСЬОГО — 50+}", img: "/images/room.png" },
    restaurant: { title: "Ресторани", category: "{КУХНЯ — 2}", img: "/images/restaurant.png" },
    spa: { title: "SPA & Beauty", category: "{РЕЛАКС — 3}", img: "/images/spa.png" },
    mice: { title: "Конференції", category: "{ПОДІЇ — 3}", img: "/images/mice.png" },
    active: { title: "Відпочинок", category: "{АКТИВ — 4}", img: "/images/activity.png" }
};

function changeMenuPreview(key) {
    const data = menuData[key];
    const img = document.getElementById('menu-preview-img');
    const title = document.getElementById('preview-title');
    const label = document.getElementById('preview-category');

    if (!data || !img) return;

    img.style.opacity = 0;
    setTimeout(() => {
        img.src = data.img;
        if (title) title.innerText = data.title;
        if (label) label.innerText = data.category;
        img.style.opacity = 1;
    }, 200);
}

let currentIdx = 0;
const totalSlides = 3;

function moveSlider(direction) {
    const inner = document.getElementById('slides-inner');
    const counterText = document.getElementById('current-slide');
    
    currentIdx += direction;

    // Циклічність (після 3-го йде 1-ше)
    if (currentIdx >= totalSlides) currentIdx = 0;
    if (currentIdx < 0) currentIdx = totalSlides - 1;

    // Зсув слайдера
    const offset = -currentIdx * 100;
    inner.style.transform = `translateX(${offset}%)`;

    // Оновлення цифри лічильника
    if (counterText) {
        counterText.innerText = currentIdx + 1;
    }
}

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