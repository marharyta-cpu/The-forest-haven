document.addEventListener('DOMContentLoaded', function() {
    const spaSwiper = new Swiper('.v-spa-swiper', {
        // Параметри для ефекту як на сайті
        loop: true,
        effect: 'fade', // Слайди будуть плавно з’являтися один поверх іншого
        fadeEffect: {
            crossFade: true
        },
        speed: 1000, // Швидкість анімації в мс
        
        // Навігація стрілками
        navigation: {
            nextEl: '.v-arrow-next',
            prevEl: '.v-arrow-prev',
        },

        // Оновлення лічильника (1/3, 2/3 і т.д.)
        on: {
            init: function () {
                updateCounter(this);
            },
            slideChange: function () {
                updateCounter(this);
            }
        }
    });

    function updateCounter(slider) {
        const counterElement = document.querySelector('.v-spa-fraction');
        if (counterElement) {
            const current = slider.realIndex + 1;
            const total = slider.slides.length;
            counterElement.textContent = `${current} / ${total}`;
        }
    }
});