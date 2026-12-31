// ==================== CAROUSEL KHO MẪU (TỰ BẮT .carousel-track + QUÁN TÍNH) ====================
document.addEventListener('DOMContentLoaded', () => {
    const tracks = document.querySelectorAll('.carousel-track');
    console.log('[kho-mau.js] Tìm thấy', tracks.length, 'hàng carousel');

    tracks.forEach(track => {
        const carousel = track.closest('.carousel-container') || track.parentElement;
        const prevBtn = carousel ? carousel.querySelector('.prev-arrow') : null;
        const nextBtn = carousel ? carousel.querySelector('.next-arrow') : null;

        let momentumID = null;

        // 1. Nút mũi tên trái / phải
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                cancelAnimationFrame(momentumID);
                track.style.removeProperty('scroll-behavior');
                track.scrollBy({ left: -320, behavior: 'smooth' });
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                cancelAnimationFrame(momentumID);
                track.style.removeProperty('scroll-behavior');
                track.scrollBy({ left: 320, behavior: 'smooth' });
            });
        }

        // 2. Kéo chuột ngang + quán tính
        let isDown = false;
        let isDragging = false;
        let startX = 0;
        let startScrollLeft = 0;
        let velX = 0;
        let lastMoveTime = 0;

        track.addEventListener('dragstart', (e) => e.preventDefault());

        const applyMomentum = () => {
            if (isDown) return;

            track.scrollLeft += velX;
            velX *= 0.92;

            if (Math.abs(velX) > 0.5) {
                momentumID = requestAnimationFrame(applyMomentum);
            } else {
                track.style.removeProperty('scroll-behavior');
            }
        };

        const stopDragging = () => {
            if (!isDown) return;
            isDown = false;
            track.style.cursor = 'grab';

            if (Date.now() - lastMoveTime > 80) {
                velX = 0;
            }
            applyMomentum();
        };

        track.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;

            if (track.scrollWidth <= track.clientWidth) {
                console.warn('[kho-mau.js] Hàng chưa đủ rộng để cuộn ngang:', track.dataset.category || track);
                return;
            }

            isDown = true;
            isDragging = false;
            velX = 0;
            lastMoveTime = Date.now();

            cancelAnimationFrame(momentumID);
            track.style.cursor = 'grabbing';
            track.style.setProperty('scroll-behavior', 'auto', 'important');
            track.style.setProperty('scroll-snap-type', 'none', 'important');

            startX = e.clientX;
            startScrollLeft = track.scrollLeft;
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();

            const dx = e.clientX - startX;
            if (Math.abs(dx) > 5) {
                isDragging = true;
            }

            const prevScrollLeft = track.scrollLeft;
            track.scrollLeft = startScrollLeft - dx * 1.5;
            velX = track.scrollLeft - prevScrollLeft;
            lastMoveTime = Date.now();
        });

        window.addEventListener('mouseup', stopDragging);
        window.addEventListener('blur', stopDragging);

        track.addEventListener('click', (e) => {
            if (isDragging) {
                e.preventDefault();
                e.stopPropagation();
                isDragging = false;
            }
        }, true);

        track.style.cursor = 'grab';
    });
});