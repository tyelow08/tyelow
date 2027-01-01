// ==================== CẤU HÌNH LENIS KHÔNG XUNG ĐỘT ====================
let lenis; // Khai báo biến toàn cục để các hàm khác có thể gọi tới

if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
        duration: 1.2,       
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), 
        smooth: true,
        smoothTouch: false,  
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
}

// ==================== TỐI ƯU CUỘN MƯỢT # ANCHOR (TƯƠNG THÍCH LENIS) ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault(); // Ngăn hành vi nhảy trang đột ngột mặc định
        
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);

        if (targetElement) {
            // Chiều cao của Header để trừ hao (tránh bị che khuất tiêu đề)
            const headerOffset = 100; 

            // Kiểm tra nếu thư viện Lenis đang hoạt động ổn định
            if (lenis) {
                // Sử dụng hàm scrollTo chính chủ của Lenis, tự động mượt mà không lo lag máy
                lenis.scrollTo(targetElement, {
                    offset: -headerOffset,
                    immediate: false // Giữ nguyên hiệu ứng trượt 1.2 giây mượt mà
                });
            } else {
                // Phương án dự phòng nếu Lenis bị lỗi/không tải được
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.scrollY - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'auto' // Tuyệt đối không để 'smooth' ở đây để tránh giật hình
                });
            }
        }
    });
});

// =========================================================
// HỆ THỐNG PHÁT NHẠC (MUSIC PLAYER) CHO TRANG GÓC NHỎ
// =========================================================

// 1. Mảng dữ liệu chứa danh sách bài hát
// (Sau này bạn tải file .mp3 vào thư mục dự án và thay đường dẫn vào mục 'audioSrc')
const myPlaylist = [
    {
        id: "song-01",
        title: "Giải Cứu Thế Giới",
        subtitle: "Chill - La Phước Toàn Cover x Minh Anh Cover (TyeLow Mix)",
        cover: "https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?q=80&w=200",
        audioSrc: "assets/audio/music1.mp3"
    },
    {
        id: "song-02",
        title: "Ngồi Yên Tình Yêu Sẽ Đến",
        subtitle: "Chill - Kphuong lalala x TyeLow mix",
        cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=200",
        audioSrc: "assets/audio/music2_ngoiyentinhyeuseden.mp3"
    },
    {
        id: "song-03",
        title: "Làm Sao Để Em Tựa Vào",
        subtitle: "Lofi - Sino x TyeLow mix.mp3",
        cover: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?q=80&w=200",
        audioSrc: "assets/audio/music3_lamsaodeemtuavao.mp3"
    },
    {
        id: "song-04",
        title: "Thủy Chung Remix",
        subtitle: "Remix - Thương Võ x TyeLow Mix",
        cover: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=200",
        audioSrc: "assets/audio/music4_thuychung.mp3"
    },
    {
        id: "song-05",
        title: "Thì Thầm Thích Thả Thính",
        subtitle: "Lofi - Lập Nguyên x TyeLow Mix",
        cover: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=200",
        audioSrc: "assets/audio/music5_thithamthichthathinh.mp3"
    },
    {
        id: "song-06",
        title: "Mùa Đông Thứ Hai",
        subtitle: "Chill - TyeLow",
        cover: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=200",
        audioSrc: "assets/audio/music6_muadongthuhai.mp3"
    },
    {
        id: "song-07",
        title: "0512",
        subtitle: "Chill - Hayho & Souya x TyeLow MiX",
        cover: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=200",
        audioSrc: "assets/audio/music7_0512.mp3"
    }
];

document.addEventListener('DOMContentLoaded', () => {
    const playlistContainer = document.getElementById('playlistTracks');
    if (!playlistContainer) return;

    let currentAudio = new Audio();
    let currentlyPlayingId = null;

    // Các thành phần của thanh điều khiển dưới cùng
    const playerBar = document.getElementById('playerBar');
    const barCover = document.getElementById('barCover');
    const barTitle = document.getElementById('barTitle');
    const barSubtitle = document.getElementById('barSubtitle');
    const barPlayBtn = document.getElementById('barPlayBtn');
    const iconPlayBar = barPlayBtn.querySelector('.icon-play-bar');
    const iconPauseBar = barPlayBtn.querySelector('.icon-pause-bar');
    const progressBar = document.getElementById('progressBar');
    const timeCurrent = document.getElementById('timeCurrent');
    const timeTotal = document.getElementById('timeTotal');
    const volumeBar = document.getElementById('volumeBar');

    // Hàm chuyển đổi giây thành phút:giây (VD: 125s -> 2:05)
    function formatTime(seconds) {
        if (isNaN(seconds)) return "0:00";
        const min = Math.floor(seconds / 60);
        const sec = Math.floor(seconds % 60);
        return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    }

    // 1. Tạo danh sách HTML
    function renderPlaylist() {
        playlistContainer.innerHTML = '';
        myPlaylist.forEach(song => {
            const trackItem = document.createElement('div');
            trackItem.className = 'track-item';
            trackItem.id = `track-${song.id}`;
            trackItem.innerHTML = `
                <div class="track-cover"><img src="${song.cover}" alt="Cover"></div>
                <div class="track-info">
                    <h3 class="track-title">${song.title}</h3>
                    <p class="track-subtitle">${song.subtitle}</p>
                </div>
                <div class="audio-wave">
                    <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
                </div>
                <button class="track-play-btn" data-id="${song.id}">
                    <svg class="icon-play" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                    <svg class="icon-pause" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="display:none;"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>
                </button>
            `;
            playlistContainer.appendChild(trackItem);
        });
        attachPlayEvents();
    }

    // 2. Cập nhật giao diện khi bài hát Đang phát / Tạm dừng
    function updateUIPlayState(isPlaying, songId) {
        document.querySelectorAll('.track-item').forEach(item => {
            item.classList.remove('playing');
            item.querySelector('.icon-play').style.display = 'block';
            item.querySelector('.icon-pause').style.display = 'none';
        });

        if (isPlaying && songId) {
            const activeTrack = document.getElementById(`track-${songId}`);
            activeTrack.classList.add('playing');
            activeTrack.querySelector('.icon-play').style.display = 'none';
            activeTrack.querySelector('.icon-pause').style.display = 'block';
            
            iconPlayBar.style.display = 'none';
            iconPauseBar.style.display = 'block';
        } else {
            iconPlayBar.style.display = 'block';
            iconPauseBar.style.display = 'none';
        }
    }

    // 3. Xử lý khi bấm nút Play trên Danh sách
    function attachPlayEvents() {
        document.querySelectorAll('.track-play-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const songId = this.getAttribute('data-id');
                const songData = myPlaylist.find(s => s.id === songId);

                if (currentlyPlayingId === songId) {
                    if (currentAudio.paused) currentAudio.play();
                    else currentAudio.pause();
                } else {
                    currentAudio.src = songData.audioSrc;
                    // SỬA LỖI TẠI ĐÂY: Ghi nhận ID bài hát TRƯỚC KHI phát nhạc
                    currentlyPlayingId = songId; 
                    currentAudio.play();

                    // Hiển thị thanh Player Bar và cập nhật thông tin
                    playerBar.classList.add('active');
                    barCover.src = songData.cover;
                    barTitle.innerText = songData.title;
                    barSubtitle.innerText = songData.subtitle;
                }
            });
        });
    }

    // 4. Xử lý khi bấm nút Play/Pause trên thanh Bar
    barPlayBtn.addEventListener('click', () => {
        if (currentAudio.src) {
            if (currentAudio.paused) currentAudio.play();
            else currentAudio.pause();
        }
    });

    // 5. Cập nhật thanh Tua & Thời gian liên tục khi nhạc chạy
    currentAudio.addEventListener('timeupdate', () => {
        const current = currentAudio.currentTime;
        const total = currentAudio.duration;
        
        if (total) {
            const percent = (current / total) * 100;
            progressBar.value = percent;
            timeCurrent.innerText = formatTime(current);
            // Đổ màu cam cho phần đã chạy
            progressBar.style.setProperty('--progress', `${percent}%`);
        }
    });

    // 6. Lấy tổng thời gian ngay khi load xong bài hát
    currentAudio.addEventListener('loadedmetadata', () => {
        timeTotal.innerText = formatTime(currentAudio.duration);
    });

    // 7. Xử lý người dùng kéo thanh Tua (Seek)
    progressBar.addEventListener('input', () => {
        const seekTime = (progressBar.value / 100) * currentAudio.duration;
        currentAudio.currentTime = seekTime;
        progressBar.style.setProperty('--progress', `${progressBar.value}%`);
    });

    // Lắng nghe sự kiện Audio mặc định
    currentAudio.addEventListener('play', () => updateUIPlayState(true, currentlyPlayingId));
    currentAudio.addEventListener('pause', () => updateUIPlayState(false, currentlyPlayingId));
    currentAudio.addEventListener('ended', () => updateUIPlayState(false, null));

    renderPlaylist();
    // 8. Xử lý thanh chỉnh Âm lượng
    if (volumeBar) {
        volumeBar.addEventListener('input', () => {
            const vol = volumeBar.value / 100;
            currentAudio.volume = vol;
            volumeBar.style.setProperty('--vol-progress', `${volumeBar.value}%`);
        });
    }
});
// Tính năng Copy Email ở trang Liên hệ
document.addEventListener('DOMContentLoaded', () => {
    const copyBtn = document.getElementById('copyEmailBtn');
    const myEmail = document.getElementById('myEmail');

    if(copyBtn && myEmail) {
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(myEmail.innerText).then(() => {
                // Đổi icon sang dấu tích xanh
                const originalHTML = copyBtn.innerHTML;
                copyBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
                
                // Trả về icon cũ sau 2 giây
                setTimeout(() => {
                    copyBtn.innerHTML = originalHTML;
                }, 2000);
            });
        });
    }
});
// Xử lý nút Back to Top ẩn/hiện khi cuộn trang
const backToTopBtn = document.getElementById('backToTop');

if (backToTopBtn) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}
// ==================== DYNAMIC RIPPLE CLICK EFFECT ====================
document.addEventListener('DOMContentLoaded', () => {
    // Tìm toàn bộ thẻ nút bấm, liên kết menu, nút vote, v.v...
    const interactiveElements = document.querySelectorAll('button, .btn, .nav-link, .vote-btn, .back-to-top, a.nav-link');

    interactiveElements.forEach(element => {
        // Thêm class tạo khung chứa hiệu ứng
        element.classList.add('ripple-btn');

        element.addEventListener('click', function (e) {
            // Lấy tọa độ điểm chạm/click
            const rect = this.getBoundingClientRect();
            const circle = document.createElement('span');
            const diameter = Math.max(rect.width, rect.height);
            const radius = diameter / 2;

            circle.style.width = circle.style.height = `${diameter}px`;
            circle.style.left = `${e.clientX - rect.left - radius}px`;
            circle.style.top = `${e.clientY - rect.top - radius}px`;
            circle.classList.add('ripple-circle');

            // Xóa gợn sóng cũ nếu nhấp liên tục
            const existingRipple = this.querySelector('.ripple-circle');
            if (existingRipple) {
                existingRipple.remove();
            }

            this.appendChild(circle);
        });
    });
});
// ==================== XỬ LÝ NÚT HOME ĐẶC BIỆT (XÓA LỊCH SỬ) ====================
document.addEventListener('DOMContentLoaded', () => {
    const specialHomeBtn = document.getElementById('specialHomeBtn');

    if (specialHomeBtn) {
        specialHomeBtn.addEventListener('click', function(e) {
            const homeUrl = this.getAttribute('href');

            if (homeUrl) {
                // Chặn trình duyệt mở link theo cách thông thường
                e.preventDefault(); 
                
                // Ghi đè lịch sử: Đưa người dùng về trang chủ và xóa toàn bộ 
                // vết tích của trang con họ vừa đọc ra khỏi bộ nhớ Stack
                window.location.replace(homeUrl); 
            }
        });
    }
});
// ==================== ĐIỀU KHIỂN MENU MOBILE ====================
document.addEventListener('DOMContentLoaded', () => {
    const mobileToggle = document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');

    if (mobileToggle && navMenu) {
        // 1. Mở/Đóng menu khi bấm nút Hamburger
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation(); // Ngăn sự kiện click lan ra document
            navMenu.classList.toggle('active');
        });

        // 2. ĐÓNG MENU KHI BẤM RA KHOẢNG TRỐNG BÊN NGOÀI
        document.addEventListener('click', (e) => {
            // Kiểm tra: Nếu menu đang mở VÀ vị trí bấm KHÔNG nằm trong menu cũng KHÔNG nằm trong nút hamburger
            if (navMenu.classList.contains('active') && 
                !navMenu.contains(e.target) && 
                !mobileToggle.contains(e.target)) {
                navMenu.classList.remove('active');
            }
        });
    }

    // 3. Đóng menu khi bấm chọn một trang (trên mobile)
    const menuLinks = document.querySelectorAll('.nav-link');
    menuLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (!link.classList.contains('dropdown-toggle')) {
                navMenu.classList.remove('active');
            }
        });
    });
});