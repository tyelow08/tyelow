// =========================================================
// HIỂN THỊ CHI TIẾT MẪU (TÁCH RIÊNG MẪU LẺ & MẪU COMBO)
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
    const detailCard = document.getElementById('templateDetail');
    const comboSection = document.getElementById('comboDetail');
    const notFoundBox = document.getElementById('templateNotFound');
    if (!detailCard && !comboSection) return;

    const params = new URLSearchParams(window.location.search);
    const templateId = params.get('id');

    const item = typeof TEMPLATES_DATA !== 'undefined'
        ? TEMPLATES_DATA.find(t => t.id === templateId)
        : null;

    if (!item) {
        if (detailCard) detailCard.style.display = 'none';
        if (comboSection) comboSection.style.display = 'none';
        if (notFoundBox) notFoundBox.style.display = 'block';
        return;
    }

    const isSafeUrl = (url) => typeof url === 'string' && /^https?:\/\//i.test(url.trim());
    const isCapcutLink = (url, label) =>
        (typeof url === 'string' && url.toLowerCase().includes('capcut')) ||
        (typeof label === 'string' && label.toLowerCase().includes('capcut'));

    const getRatios = (raw) => (typeof normalizeRatios === 'function' ? normalizeRatios(raw) : []);
    const getChipClass = (label) => (typeof getRatioChipClass === 'function' ? getRatioChipClass(label) : '');
    const parseRatio = (raw) => (typeof parseAspectRatioValue === 'function' ? parseAspectRatioValue(raw) : null);
    const pureRatioRegex = /^\d+(?:\.\d+)?\s*[:/]\s*\d+(?:\.\d+)?$/;

    function applyBadgeStyle(el, category, label) {
        if (!el) return;
        el.textContent = label || (category ? category.toUpperCase() : 'MẪU');
        el.classList.remove('is-capcut', 'is-pptx', 'is-outro');
        if (category === 'intro') el.classList.add('is-capcut');
        else if (category === 'pptx') el.classList.add('is-pptx');
        else if (category === 'outro') el.classList.add('is-outro');
    }

    function renderRatioChips(container, rawRatio, addSinglePrefix) {
        if (!container) return [];
        const ratios = getRatios(rawRatio);
        container.innerHTML = '';

        if (ratios.length > 0) {
            ratios.forEach(label => {
                const chip = document.createElement('span');
                const extraClass = getChipClass(label);
                chip.className = `ratio-chip ${extraClass}`.trim();
                chip.textContent = (addSinglePrefix && ratios.length === 1 && pureRatioRegex.test(label))
                    ? `Tỉ lệ ${label}`
                    : label;
                container.appendChild(chip);
            });
            container.style.display = 'inline-flex';
        } else {
            container.style.display = 'none';
        }
        return ratios;
    }

    function renderIncludesList(boxEl, listEl, includes) {
        if (!boxEl || !listEl) return;
        if (Array.isArray(includes) && includes.length > 0) {
            listEl.innerHTML = '';
            includes.forEach(text => {
                const li = document.createElement('li');
                li.textContent = text;
                listEl.appendChild(li);
            });
            boxEl.style.display = 'block';
        } else {
            boxEl.style.display = 'none';
        }
    }

    function findParsedRatio(target) {
        let parsed = parseRatio(target.frameRatio);
        if (parsed) return parsed;
        const ratios = getRatios(target.ratio);
        for (const r of ratios) {
            const candidate = parseRatio(r);
            if (candidate) return candidate;
        }
        return null;
    }

    document.title = `${item.name} - TyeLow`;
    if (notFoundBox) notFoundBox.style.display = 'none';

    // ==================== CHẾ ĐỘ 1: TRANG CHI TIẾT COMBO ====================
    const comboItems = (item.category === 'combo' && typeof resolveComboItems === 'function')
        ? resolveComboItems(item)
        : [];

    if (comboSection && item.category === 'combo' && comboItems.length > 0) {
        if (detailCard) detailCard.style.display = 'none';

        const comboHero = document.getElementById('comboHero');
        const comboThumbBox = document.getElementById('comboThumbBox');
        const comboThumb = document.getElementById('comboThumb');
        const comboBadge = document.getElementById('comboBadge');
        const comboCount = document.getElementById('comboCount');
        const comboRatio = document.getElementById('comboRatio');
        const comboTitle = document.getElementById('comboTitle');
        const comboDesc = document.getElementById('comboDesc');
        const comboIncludesBox = document.getElementById('comboIncludesBox');
        const comboIncludes = document.getElementById('comboIncludes');
        const comboItemsList = document.getElementById('comboItemsList');
        const comboGuideNote = document.getElementById('comboGuideNote');

        // Ảnh đại diện combo (nếu bỏ trống thì tự lấy ảnh mẫu con đầu tiên)
        const heroThumbSrc = item.thumb || (comboItems.find(sub => sub.thumb) || {}).thumb || '';
        if (heroThumbSrc && comboThumb && comboThumbBox) {
            comboThumb.src = heroThumbSrc;
            comboThumb.alt = item.name;
            comboThumbBox.style.display = 'block';
            if (comboHero) comboHero.classList.remove('no-thumb');
        } else {
            if (comboThumbBox) comboThumbBox.style.display = 'none';
            if (comboHero) comboHero.classList.add('no-thumb');
        }

        applyBadgeStyle(comboBadge, 'combo', item.badge || 'COMBO');
        if (comboCount) comboCount.textContent = `Gồm ${comboItems.length} mẫu`;
        renderRatioChips(comboRatio, item.ratio, false);
        if (comboTitle) comboTitle.textContent = item.name;
        if (comboDesc) comboDesc.textContent = item.description || '';
        renderIncludesList(comboIncludesBox, comboIncludes, item.includes);

        // Đổ từng mẫu con (ảnh riêng + thông tin riêng + nút mở riêng)
        if (comboItemsList) {
            comboItemsList.innerHTML = '';

            comboItems.forEach((sub, idx) => {
                const card = document.createElement('article');
                card.className = 'combo-item-card';

                // Cột trái: Ảnh tương ứng với từng mẫu
                const media = document.createElement('div');
                media.className = 'combo-item-media';

                const parsedSubRatio = findParsedRatio(sub);
                if (parsedSubRatio && parsedSubRatio.value < 0.85) {
                    media.classList.add('is-vertical');
                }

                if (sub.thumb) {
                    const img = document.createElement('img');
                    img.src = sub.thumb;
                    img.alt = sub.name;
                    img.loading = 'lazy';
                    media.appendChild(img);
                } else {
                    const placeholder = document.createElement('div');
                    placeholder.className = 'combo-item-placeholder';
                    placeholder.textContent = 'Chưa có ảnh xem trước';
                    media.appendChild(placeholder);
                }

                const indexTag = document.createElement('span');
                indexTag.className = 'combo-item-index';
                indexTag.textContent = String(idx + 1).padStart(2, '0');
                media.appendChild(indexTag);

                // Cột phải: Thông tin & nút hành động riêng
                const body = document.createElement('div');
                body.className = 'combo-item-body';

                const meta = document.createElement('div');
                meta.className = 'detail-meta';

                const badge = document.createElement('span');
                badge.className = 'detail-badge';
                applyBadgeStyle(badge, sub.category, sub.badge);
                meta.appendChild(badge);

                const ratioWrap = document.createElement('div');
                ratioWrap.className = 'detail-ratio combo-item-ratios';
                renderRatioChips(ratioWrap, sub.ratio, false);
                if (ratioWrap.childElementCount > 0) {
                    meta.appendChild(ratioWrap);
                }

                body.appendChild(meta);

                const title = document.createElement('h3');
                title.className = 'combo-item-title';
                title.textContent = sub.name;
                body.appendChild(title);

                if (sub.description) {
                    const desc = document.createElement('p');
                    desc.className = 'combo-item-desc';
                    desc.textContent = sub.description;
                    body.appendChild(desc);
                }

                if (sub.note) {
                    const note = document.createElement('p');
                    note.className = 'combo-item-note';
                    note.textContent = `Ghi chú: ${sub.note}`;
                    body.appendChild(note);
                }

                const actions = document.createElement('div');
                actions.className = 'combo-item-actions';

                const defaultLabel = sub.category === 'pptx' ? 'Tải mẫu PowerPoint' : 'Dùng mẫu trên CapCut';
                const label = sub.actionLabel || defaultLabel;

                const actionBtn = document.createElement('a');
                actionBtn.className = 'detail-action-btn combo-item-action-btn';

                if (isSafeUrl(sub.actionUrl)) {
                    actionBtn.href = sub.actionUrl.trim();
                    actionBtn.target = '_blank';
                    actionBtn.rel = 'noopener noreferrer';

                    if (isCapcutLink(sub.actionUrl, label)) {
                        const icon = document.createElement('img');
                        icon.src = '../assets/images/capcutlogo.svg';
                        icon.alt = 'CapCut';
                        icon.className = 'action-btn-icon';
                        actionBtn.appendChild(icon);
                    }

                    const textSpan = document.createElement('span');
                    textSpan.textContent = label;
                    actionBtn.appendChild(textSpan);
                } else {
                    actionBtn.classList.add('is-disabled');
                    actionBtn.textContent = 'Link đang cập nhật';
                }

                actions.appendChild(actionBtn);

                // Nếu mẫu lấy từ danh mục sẵn thì hiện thêm nút mở trang chi tiết riêng của nó
                if (sub.isLinked && sub.id) {
                    const detailLink = document.createElement('a');
                    detailLink.className = 'detail-secondary-btn combo-item-detail-link';
                    detailLink.href = `chi-tiet.html?id=${encodeURIComponent(sub.id)}`;
                    detailLink.textContent = 'Xem chi tiết →';
                    actions.appendChild(detailLink);
                }

                body.appendChild(actions);
                card.appendChild(media);
                card.appendChild(body);
                comboItemsList.appendChild(card);
            });
        }

        // Gợi ý hướng dẫn tự khớp theo các loại mẫu có trong combo
        if (comboGuideNote) {
            const hasPptx = comboItems.some(sub => sub.category === 'pptx');
            const hasCapcut = comboItems.some(sub =>
                sub.category === 'intro' || sub.category === 'outro' || isCapcutLink(sub.actionUrl, sub.actionLabel)
            );

            comboGuideNote.innerHTML = '';
            if (hasCapcut || hasPptx) {
                comboGuideNote.appendChild(document.createTextNode('Chưa biết cách ghép bộ combo? Xem '));
                if (hasCapcut) {
                    const aCap = document.createElement('a');
                    aCap.href = '../huong-dan-capcut.html';
                    aCap.textContent = 'hướng dẫn dùng mẫu CapCut';
                    comboGuideNote.appendChild(aCap);
                }
                if (hasCapcut && hasPptx) {
                    comboGuideNote.appendChild(document.createTextNode(' và '));
                }
                if (hasPptx) {
                    const aPpt = document.createElement('a');
                    aPpt.href = '../huong-dan-powerpoint.html';
                    aPpt.textContent = 'hướng dẫn chèn video vào PowerPoint';
                    comboGuideNote.appendChild(aPpt);
                }
                comboGuideNote.appendChild(document.createTextNode('.'));
                comboGuideNote.style.display = 'block';
            } else {
                comboGuideNote.style.display = 'none';
            }
        }

        comboSection.style.display = 'block';
        return;
    }

    // ==================== CHẾ ĐỘ 2: TRANG CHI TIẾT MẪU LẺ ====================
    if (comboSection) comboSection.style.display = 'none';
    if (!detailCard) return;

    document.getElementById('detailTitle').textContent = item.name;
    document.getElementById('detailDesc').textContent = item.description || '';
    applyBadgeStyle(document.getElementById('detailBadge'), item.category, item.badge);
    renderRatioChips(document.getElementById('detailRatio'), item.ratio, true);

    const thumbBox = document.getElementById('detailThumbBox');
    thumbBox.classList.remove('is-vertical');
    thumbBox.style.aspectRatio = '';
    thumbBox.style.maxWidth = '';
    thumbBox.style.margin = '';

    const parsedFrame = findParsedRatio(item);
    if (parsedFrame) {
        thumbBox.style.aspectRatio = `${parsedFrame.w} / ${parsedFrame.h}`;
        if (parsedFrame.value < 0.7) {
            thumbBox.style.maxWidth = '320px';
            thumbBox.style.margin = '0 auto';
        } else if (parsedFrame.value < 1.1) {
            thumbBox.style.maxWidth = '400px';
            thumbBox.style.margin = '0 auto';
        }
    }

    const thumbImg = document.getElementById('detailThumb');
    thumbImg.src = item.thumb;
    thumbImg.alt = item.name;

    renderIncludesList(
        document.getElementById('detailIncludesBox'),
        document.getElementById('detailIncludes'),
        item.includes
    );

    const actionBtn = document.getElementById('detailActionBtn');
    const actionIcon = document.getElementById('detailActionIcon');
    const actionText = document.getElementById('detailActionText');
    const defaultLabel = item.category === 'pptx' ? 'Tải mẫu PowerPoint' : 'Dùng mẫu trên CapCut';
    const label = item.actionLabel || defaultLabel;

    if (isSafeUrl(item.actionUrl)) {
        actionBtn.href = item.actionUrl.trim();
        actionBtn.classList.remove('is-disabled');
        actionText.textContent = label;
        actionIcon.style.display = isCapcutLink(item.actionUrl, label) ? 'block' : 'none';
    } else {
        actionBtn.removeAttribute('href');
        actionBtn.classList.add('is-disabled');
        actionText.textContent = 'Link đang cập nhật';
        actionIcon.style.display = 'none';
    }

    const extraContainer = document.getElementById('detailExtraActions');
    extraContainer.innerHTML = '';
    if (Array.isArray(item.extraButtons) && item.extraButtons.length > 0) {
        let count = 0;
        item.extraButtons.forEach(btnData => {
            if (!isSafeUrl(btnData.url)) return;
            const a = document.createElement('a');
            a.className = 'detail-secondary-btn';
            a.href = btnData.url.trim();
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = btnData.label || 'Mở liên kết';
            extraContainer.appendChild(a);
            count++;
        });
        extraContainer.style.display = count > 0 ? 'flex' : 'none';
    } else {
        extraContainer.style.display = 'none';
    }

    const guideLink = document.getElementById('detailGuideLink');
    if (item.category === 'pptx') {
        guideLink.href = '../huong-dan-powerpoint.html';
        guideLink.textContent = 'hướng dẫn chèn video vào PowerPoint';
    } else {
        guideLink.href = '../huong-dan-capcut.html';
        guideLink.textContent = 'hướng dẫn dùng mẫu CapCut';
    }

    detailCard.style.display = 'grid';
});