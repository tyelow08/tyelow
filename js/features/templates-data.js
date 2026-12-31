// =========================================================
// category: "combo" | "intro" | "pptx" | "outro"
// ratio: "16:9" hoặc "9:16"
// =========================================================

const TEMPLATES_DATA = [
    // ---------- 1. MẪU COMBO ----------
    {
        id: "combo-1",
        category: "combo",
        name: "Combo 1",
        badge: "COMBO",
        thumb: "https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=900",
        ratio: ["Intro", "Outro"],
        description: "Bộ mẫu đồng bộ phong cách năng động, gồm mở bài CapCut, slide thuyết trình và đoạn kết để bạn làm trọn gói một bài thuyết trình.",
        includes: [
            "Intro CapCut tỉ lệ 16:9",
            "Slide PowerPoint chỉnh sửa được chữ & ảnh",
            "Outro CapCut đồng bộ màu sắc"
        ],
        actionLabel: "Dùng mẫu Intro trên CapCut",
        actionUrl: "https://mobile.capcutshare.com/sv2/ZSgqjcckk/",
        comboItems: [
            "intro-1",
            "outro-youtube-01",
        ]
    },
    {
        id: "combo-2",
        category: "combo",
        name: "Combo 2",
        badge: "COMBO",
        thumb: "../assets/images/intro/intro-anime-01.jpg",
        ratio: ["Intro", "Outro"],
        description: "Mẫu intro nhịp nhanh, hiệu ứng ánh sáng hợp video review phim hoặc thuyết trình nhóm.",
        includes: [],
        actionLabel: "Dùng mẫu trên CapCut",
        actionUrl: "https://mobile.capcutshare.com/sv2/..."
    },

    // ---------- 2. INTRO CAPCUT ----------
    {
        id: "intro-1",
        category: "intro",
        name: "Intro 1",
        badge: "CapCut",
        thumb: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=900",
        ratio: "16:9",
        description: "Mẫu intro nhịp nhanh, hiệu ứng chuyển cảnh mạnh, phù hợp mở đầu video game hoặc bài thuyết trình chủ đề công nghệ.",
        includes: [123],
        actionLabel: "Dùng mẫu trên CapCut",
        actionUrl: "https://mobile.capcutshare.com/sv2/ZSgqjcckk/"
    },

    {
        id: "intro-2",
        category: "intro",
        name: "Intro 2",
        badge: "CapCut",
        thumb: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=900",
        ratio: "16:9",
        description: "Mẫu intro nhịp nhanh, hiệu ứng chuyển cảnh mạnh, phù hợp mở đầu video game hoặc bài thuyết trình chủ đề công nghệ.",
        includes: [123],
        actionLabel: "Dùng mẫu trên CapCut",
        actionUrl: "https://mobile.capcutshare.com/sv2/ZSgqjcckk/"
    },

    // ---------- 3. MẪU PPTX ----------
    {
        id: "pptx-thuyet-trinh-01",
        category: "pptx",
        name: "Slide Thuyết Trình Đa Dụng",
        badge: "PPTX",
        thumb: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?q=80&w=900",
        ratio: "16:9",
        description: "Bộ slide tối giản, bố cục thoáng, dễ thay nội dung cho các bài thuyết trình nhóm.",
        includes: [
            "Tệp PowerPoint (.pptx)",
            "Dễ dàng chèn thêm video Intro/Outro"
        ],
        actionLabel: "Tải mẫu PowerPoint",
        actionUrl: ""
    },

    // ---------- 4. OUTRO CAPCUT ----------
    {
        id: "outro-youtube-01",
        category: "outro",
        name: "Mẫu Outro YouTube",
        badge: "OUTRO",
        thumb: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=900",
        ratio: "16:9",
        description: "Đoạn kết gọn gàng, phù hợp khép lại bài thuyết trình hoặc video ngắn trên TikTok, YouTube.",
        includes: [],
        actionLabel: "Dùng mẫu trên CapCut",
        actionUrl: "https://mobile.capcutshare.com/sv2/ZSgqJ48gd/"
    }
];
// =========================================================
// HÀM XỬ LÝ RATIO TÙY CHỈNH (DÙNG CHUNG CHO KHO MẪU & CHI TIẾT)
// =========================================================
function normalizeRatios(ratio) {
    if (Array.isArray(ratio)) {
        return ratio.map(r => String(r ?? '').trim()).filter(Boolean);
    }
    if (typeof ratio === 'string' && ratio.trim() !== '') {
        return [ratio.trim()];
    }
    return [];
}

function parseAspectRatioValue(text) {
    if (typeof text !== 'string') return null;
    const match = text.match(/(\d+(?:\.\d+)?)\s*[:/]\s*(\d+(?:\.\d+)?)/);
    if (!match) return null;
    const w = parseFloat(match[1]);
    const h = parseFloat(match[2]);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
    return { w, h, value: w / h };
}

function getRatioChipClass(text) {
    const lower = text.toLowerCase();
    const parsed = parseAspectRatioValue(lower);
    if (parsed) {
        if (parsed.value < 0.85) return 'is-vertical';
        if (parsed.value <= 1.15) return 'is-square';
        return 'is-landscape';
    }
    if (lower.includes('dọc')) return 'is-vertical';
    if (lower.includes('vuông')) return 'is-square';
    if (lower.includes('ngang')) return 'is-landscape';
    return '';
}
// =========================================================
// GOM CÁC MẪU CON TỪ ID CÓ SẴN VÀO TRONG COMBO
// =========================================================
function resolveComboItems(comboItem) {
    if (!comboItem || !Array.isArray(comboItem.comboItems) || typeof TEMPLATES_DATA === 'undefined') {
        return [];
    }

    return comboItem.comboItems
        .map((entry) => {
            // Dạng 1: Ghi thẳng mã id của mẫu có sẵn
            if (typeof entry === 'string') {
                const targetId = entry.trim();
                if (!targetId || targetId === comboItem.id) return null;
                const found = TEMPLATES_DATA.find(t => t.id === targetId && t.category !== 'combo');
                if (!found) {
                    console.warn(`Không tìm thấy mẫu "${targetId}" trong combo "${comboItem.id}"`);
                    return null;
                }
                return { ...found, isLinked: true, note: '' };
            }

            // Dạng 2: Object (lấy mẫu sẵn kèm ghi chú/ghi đè, hoặc nhập mẫu riêng chỉ cho combo)
            if (entry && typeof entry === 'object') {
                if (typeof entry.id === 'string' && entry.id.trim() !== '') {
                    const targetId = entry.id.trim();
                    if (targetId === comboItem.id) return null;
                    const found = TEMPLATES_DATA.find(t => t.id === targetId && t.category !== 'combo');
                    if (!found) {
                        console.warn(`Không tìm thấy mẫu "${targetId}" trong combo "${comboItem.id}"`);
                        return null;
                    }
                    return {
                        ...found,
                        ...entry,
                        id: found.id,
                        isLinked: true,
                        note: entry.note || ''
                    };
                }

                return {
                    id: '',
                    category: entry.category || 'intro',
                    name: entry.name || 'Mẫu thành phần',
                    badge: entry.badge || (entry.category ? entry.category.toUpperCase() : 'MẪU'),
                    thumb: entry.thumb || '',
                    ratio: entry.ratio || '',
                    description: entry.description || '',
                    actionLabel: entry.actionLabel || '',
                    actionUrl: entry.actionUrl || '',
                    note: entry.note || '',
                    isLinked: false
                };
            }

            return null;
        })
        .filter(Boolean);
}