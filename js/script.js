// --- 1. ГЛОБАЛЬНІ ДАНІ ---
let bookingData = {
    rooms: [{ adults: 2, children: 0 }]
};

let currentViewDate = new Date();
let startDate = null;
let endDate = null;

// --- 2. ІНІЦІАЛІЗАЦІЯ ПРИ ЗАВАНТАЖЕННІ ---
document.addEventListener('DOMContentLoaded', () => {
    // Базові ініціалізації
    if (typeof renderRooms === "function") renderRooms();
    if (typeof generateCalendar === "function") generateCalendar();
    if (typeof updateSummary === "function") updateSummary();
    if (typeof initCursor === "function") initCursor();

    // 1. Закриття випадаючих вікон (пошук/гості)
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.v-search-item')) {
            document.querySelectorAll('.v-dropdown-window').forEach(win => {
                win.style.display = 'none';
            });
        }
    });

    // 2. Логіка Меню (Відкриття/Закриття та Скрол)
    const menuTrigger = document.querySelector('.v-menu-trigger');
    const closeMenuBtn = document.querySelector('.v-close-menu');
    const menuLinks = document.querySelectorAll('.v-menu-links li');

    if (menuTrigger) {
        menuTrigger.onclick = (e) => {
            e.preventDefault();
            toggleMenu();
        };
    }

    if (closeMenuBtn) {
        closeMenuBtn.onclick = () => toggleMenu();
    }

    // Клік по пунктах меню для плавного скролу
    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const onclickAttr = link.getAttribute('onclick');
            if (!onclickAttr) return;

            const match = onclickAttr.match(/'#(.*?)'/);
            if (match) {
                const targetId = match[1];
                const targetSection = document.getElementById(targetId);

                if (targetSection) {
                    e.preventDefault();
                    toggleMenu(); // Закриваємо меню спочатку

                    setTimeout(() => {
                        targetSection.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }, 400);
                }
            }
        });
    });

    // 3. Swiper ініціалізація
    if (typeof Swiper !== 'undefined') {
        new Swiper('.v-rooms-swiper', {
            slidesPerView: 1.5,
            centeredSlides: true,
            spaceBetween: 30,
            loop: true,
            navigation: {
                nextEl: '.v-slider-next',
                prevEl: '.v-slider-prev',
            },
            speed: 800,
            breakpoints: {
                320: { slidesPerView: 1, spaceBetween: 10 },
                1024: { slidesPerView: 1.5, spaceBetween: 30 }
            }
        });
    }

    // 4. Reveal анімації (поява тексту)
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                entry.target.classList.add('v-visible');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.v-reveal, .v-about-title, .v-about-text').forEach(el => {
        revealObserver.observe(el);
    });

    // 5. Календар Flatpickr (якщо є)
    const dateInput = document.getElementById('date-input');
    if (dateInput && typeof flatpickr !== 'undefined') {
        flatpickr(dateInput, {
            mode: "range",
            minDate: "today",
            locale: "uk",
            dateFormat: "d.m.Y"
        });
    }

    // 6. Перехід сторінок (overlay)
    const overlay = document.getElementById('v-transition-overlay');
    if (overlay) {
        setTimeout(() => overlay.classList.remove('v-active'), 100);
    }
});

// --- 3. ФУНКЦІЇ МЕНЮ ---
function toggleMenu() {
    const menu = document.getElementById('full-menu');
    if (!menu) return;
    
    const isOpen = menu.classList.toggle('is-open');
    // Блокуємо скрол коли меню відкрите, повертаємо коли закрите
    document.body.style.overflow = isOpen ? 'hidden' : '';
}

function changeMenuPreview(key) {
    const menuData = {
        rooms: { title: "Номери", category: "{Всього — 50+}", img: "/images/room.png" },
        restaurant: { title: "Ресторани", category: "{Кухня — 2}", img: "/images/restaurant.png" },
        spa: { title: "SPA & Beauty", category: "{Релакс — 3}", img: "/images/spa.png" },
        mice: { title: "Конференції", category: "{Події — 3}", img: "/images/mice.png" },
        active: { title: "Відпочинок", category: "{Актив — 4}", img: "/images/activity.png" }
    };

    const data = menuData[key];
    const img = document.getElementById('menu-preview-img');
    const title = document.getElementById('preview-title');
    const label = document.getElementById('preview-category');

    if (data && img && title && label) {
        img.style.opacity = 0;
        setTimeout(() => {
            img.src = data.img;
            title.innerText = data.title;
            label.innerText = data.category;
            img.style.opacity = 1;
        }, 200);
    }
}

// --- 4. ЛОГІКА ПОШУКУ ТА БРОНЮВАННЯ ---
function toggleSearchWindow(id, event) {
    if (event) event.stopPropagation();
    const targetWindow = document.getElementById(id);
    const isOpen = targetWindow.style.display === 'block';
    document.querySelectorAll('.v-dropdown-window').forEach(win => win.style.display = 'none');
    if (!isOpen) targetWindow.style.display = 'block';
}

function updateCounter(roomIndex, type, delta, event) {
    if (event) event.stopPropagation();
    const room = bookingData.rooms[roomIndex];
    if (type === 'adults') room.adults = Math.max(1, room.adults + delta);
    else room.children = Math.max(0, room.children + delta);
    renderRooms();
    updateSummary();
}

function renderRooms() {
    const container = document.getElementById('rooms-container');
    if (!container) return;
    container.innerHTML = bookingData.rooms.map((room, index) => `
        <div class="v-room-item" onclick="event.stopPropagation()">
            <div class="v-guest-header">
                <span>${index + 1} НОМЕР</span>
                ${index > 0 ? `<span class="v-remove-room" onclick="removeRoom(${index}, event)">ВИДАЛИТИ —</span>` : ''}
            </div>
            <div class="v-guest-row">
                <span>Дорослі</span>
                <div class="v-counter">
                    <button onclick="updateCounter(${index}, 'adults', -1, event)">—</button>
                    <span>${room.adults}</span>
                    <button onclick="updateCounter(${index}, 'adults', 1, event)">+</button>
                </div>
            </div>
        </div>`).join('');
}

function updateSummary() {
    const label = document.getElementById('guests-summary');
    if (!label) return;
    const adults = bookingData.rooms.reduce((s, r) => s + r.adults, 0);
    const children = bookingData.rooms.reduce((s, r) => s + r.children, 0);
    label.innerText = `Дорослі: ${adults}, Діти: ${children}, Номери: ${bookingData.rooms.length}`;
}

// --- 5. КАЛЕНДАР (РУЧНИЙ) ---
function generateCalendar() {
    const monthNames = ["Січень", "Лютий", "Березень", "Квітень", "Травень", "Червень", "Липень", "Серпень", "Вересень", "Жовтень", "Листопад", "Грудень"];
    let leftDate = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth(), 1);
    let rightDate = new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() + 1, 1);

    const lTitle = document.getElementById('month-left-title');
    const rTitle = document.getElementById('month-right-title');
    if (lTitle) lTitle.innerText = `${monthNames[leftDate.getMonth()]} ${leftDate.getFullYear()}`;
    if (rTitle) rTitle.innerText = `${monthNames[rightDate.getMonth()]} ${rightDate.getFullYear()}`;

    renderMonthGrid('grid-left', leftDate);
    renderMonthGrid('grid-right', rightDate);
}

function renderMonthGrid(containerId, date) {
    const grid = document.getElementById(containerId);
    if (!grid) return;
    grid.innerHTML = '<div class="v-day-name">Пн</div><div class="v-day-name">Вт</div><div class="v-day-name">Ср</div><div class="v-day-name">Чт</div><div class="v-day-name">Пт</div><div class="v-day-name">Сб</div><div class="v-day-name">Нд</div>';
    
    const year = date.getFullYear(), month = date.getMonth();
    let firstDay = new Date(year, month, 1).getDay();
    firstDay = (firstDay === 0) ? 6 : firstDay - 1;
    
    for (let i = 0; i < firstDay; i++) grid.appendChild(document.createElement('div'));
    
    for (let d = 1; d <= new Date(year, month + 1, 0).getDate(); d++) {
        const dayEl = document.createElement('div');
        const curr = new Date(year, month, d);
        dayEl.className = 'v-calendar-day';
        dayEl.innerText = d;
        if (startDate && curr.getTime() === startDate.getTime()) dayEl.classList.add('selected');
        if (endDate && curr.getTime() === endDate.getTime()) dayEl.classList.add('selected');
        if (startDate && endDate && curr > startDate && curr < endDate) dayEl.classList.add('in-range');
        dayEl.onclick = (e) => { e.stopPropagation(); handleDateSelection(curr); };
        grid.appendChild(dayEl);
    }
}

function handleDateSelection(date) {
    if (!startDate || (startDate && endDate)) { startDate = date; endDate = null; }
    else if (date < startDate) { startDate = date; }
    else if (date.getTime() === startDate.getTime()) { startDate = null; }
    else { endDate = date; }
    generateCalendar();
    updateDateSummary();
}

function updateDateSummary() {
    const label = document.querySelector('.v-search-item[onclick*="date-window"] .v-search-label');
    if (!label) return;
    const opt = { day: '2-digit', month: '2-digit', year: 'numeric' };
    label.innerText = (startDate && endDate) 
        ? `${startDate.toLocaleDateString('uk-UA', opt)} — ${endDate.toLocaleDateString('uk-UA', opt)}` 
        : (startDate ? "Оберіть дату виїзду" : "Оберіть дати");
}

// --- 6. КУРСОР ТА ІНШЕ ---
function initCursor() {
    const dot = document.querySelector('.cursor-dot');
    const outline = document.querySelector('.cursor-outline');
    if (!dot || !outline) return;
    window.addEventListener('mousemove', (e) => {
        dot.style.left = e.clientX + 'px';
        dot.style.top = e.clientY + 'px';
        outline.animate({ left: `${e.clientX}px`, top: `${e.clientY}px` }, { duration: 500, fill: "forwards" });
    });
}

function changeFoodPreview(key) {
    const foodData = {
        foodforest: { link: "/detail-pages/ff-menu.pdf", main: 'images/rest-main.jpg', sub: 'images/rest-sub.jpg' },
        poolbar:    { link: "/detail-pages/pb-menu.pdf", main: 'images/pool-main.jpg', sub: 'images/pool-sub.jpg' },
        lobbybar:   { link: "/detail-pages/lb-menu.pdf", main: 'images/lobby-main.jpg', sub: 'images/lobby-sub.jpg' },
        phytobar:   { link: "/detail-pages/phb-menu.pdf", main: 'images/phyto-main.jpg', sub: 'images/phyto-sub.jpg' }
    };

    const data = foodData[key];
    const mainImg = document.getElementById('food-main-img');
    const subImg = document.getElementById('food-sub-img');
    const linkDisplay = document.getElementById('food-dynamic-link');

    if (data) {
        // Зміна фото
        if (mainImg) mainImg.src = data.main;
        if (subImg) subImg.src = data.sub;
        
        // Зміна посилання (href)
        if (linkDisplay) {
            linkDisplay.href = data.link;
        }
    }

    // Підсвітка активного пункту в меню (01, 02...)
    document.querySelectorAll('.v-food-list li').forEach(item => {
        item.classList.remove('active');
    });
    
    // Знаходимо потрібний пункт за назвою ключа
    const activeItem = Array.from(document.querySelectorAll('.v-food-list li'))
                            .find(li => li.getAttribute('onmouseenter').includes(key));
    if (activeItem) activeItem.classList.add('active');
}

// Функція для плавного переходу між сторінками
function navigateToPage(url) {
    const overlay = document.getElementById('v-transition-overlay');
    
    if (overlay) {
        // 1. Активуємо завісу (додаємо клас)
        overlay.classList.add('v-active');
        
        // 2. Чекаємо завершення анімації (0.5 сек) і переходимо
        setTimeout(() => {
            window.location.href = url;
        }, 500);
    } else {
        // Якщо overlay не знайдено, просто переходимо
        window.location.href = url;
    }
}

