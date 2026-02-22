const swiper = new Swiper('.v-kids-swiper', {
    loop: true,
    speed: 800,
    navigation: {
        nextEl: '.v-next',
        prevEl: '.v-prev',
    },
    on: {
        slideChange: function () {
            // Оновлення лічильника (наприклад 1 / 2)
            document.getElementById('current-slide').innerText = this.realIndex + 1;
        },
    },
});