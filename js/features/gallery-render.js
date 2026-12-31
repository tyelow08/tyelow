// =========================================================
// TỰ ĐỔ 4 HÀNG THẺ MẪU TỪ TEMPLATES_DATA VÀO kho-mau.html
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
    if (typeof TEMPLATES_DATA === 'undefined') return;

    const categoryConfig = {
        combo: { cardClass: 'combo-card', badgeClass: 'combo-badge', hasPlay: false },
        intro: { cardClass: 'standard-card', badgeClass: 'app-badge', hasPlay: false },
        pptx:  { cardClass: 'standard-card', badgeClass: 'pptx-badge', hasPlay: false },
        outro: { cardClass: 'standard-card', badgeClass: 'outro-badge', hasPlay: false }
    };

    document.querySelectorAll('.carousel-track[data-category]').forEach(track => {
        const category = track.getAttribute('data-category');
        const config = categoryConfig[category] || categoryConfig.intro;
        const items = TEMPLATES_DATA.filter(item => item.category === category);

        track.innerHTML = '';

        if (items.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.textContent = 'Đang cập nhật mẫu mới...';
            emptyMsg.style.cssText = 'color:#64748b; font-size:14px; padding:12px 0; margin:0;';
            track.appendChild(emptyMsg);
            return;
        }

        items.forEach(item => {
            const card = document.createElement('a');
            card.href = `chi-tiet.html?id=${encodeURIComponent(item.id)}`;
            card.className = `template-card ${config.cardClass}`;

            const thumbWrap = document.createElement('div');
            thumbWrap.className = 'card-thumb';

            const img = document.createElement('img');
            img.src = item.thumb;
            img.alt = item.name;
            img.loading = 'lazy';
            thumbWrap.appendChild(img);

            const badge = document.createElement('span');
            badge.className = `badge ${config.badgeClass}`;
            badge.textContent = item.badge || category.toUpperCase();
            thumbWrap.appendChild(badge);

            if (config.hasPlay) {
                const playOverlay = document.createElement('div');
                playOverlay.className = 'play-btn-overlay';
                playOverlay.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> Play';
                thumbWrap.appendChild(playOverlay);
            }

            const info = document.createElement('div');
            info.className = 'card-info';

            const title = document.createElement('h3');
            title.className = 'template-name';
            title.textContent = item.name;
            info.appendChild(title);

            // Hàng nhãn ratio / loại mẫu tùy chỉnh
            const ratios = typeof normalizeRatios === 'function' ? normalizeRatios(item.ratio) : [];
            if (ratios.length > 0) {
                const ratioGroup = document.createElement('div');
                ratioGroup.className = 'card-ratios';

                ratios.forEach(label => {
                    const chip = document.createElement('span');
                    const extraClass = typeof getRatioChipClass === 'function' ? getRatioChipClass(label) : '';
                    chip.className = `ratio-chip ${extraClass}`.trim();
                    chip.textContent = label;
                    ratioGroup.appendChild(chip);
                });

                info.appendChild(ratioGroup);
            }

            const viewLink = document.createElement('span');
            viewLink.className = 'view-link';
            viewLink.textContent = 'Xem mẫu →';
            info.appendChild(viewLink);

            card.appendChild(thumbWrap);
            card.appendChild(info);
            track.appendChild(card);
        });
    });
});