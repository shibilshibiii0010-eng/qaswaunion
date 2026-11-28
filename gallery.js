/**
 * QASWA Intelligent Interactive Gallery Engine
 * Real-time synchronization with Firestore 'gallery' collection,
 * Instant multi-attribute search, category filtering,
 * Fullscreen Lightbox Viewer with Zoom, Prev/Next, and Share.
 * Visual Design aligned with Reference: media_1795504845627_ff4dc36f.jpg
 */

// Fallback catalog of 37 verified gallery photos from database
const STATIC_FALLBACK_GALLERY = [
    { id: '1', image: 'https://i.ibb.co/jvdYTqqK/qaswa1.webp', category: 'celebrations', title: 'QASWA Students Union 5th Anniversary', date: '2026' },
    { id: '2', image: 'https://i.ibb.co/GQrJj3hz/last4.webp', category: 'sports', title: 'Inter-Batch Football Championship Squad', date: '2026' },
    { id: '3', image: 'https://i.ibb.co/spH2D84C/last4-Copy.webp', category: 'sports', title: 'Annual Athletics Jersey Unveiling', date: '2026' },
    { id: '4', image: 'https://i.ibb.co/BV8npvgy/Work-8.png', category: 'events', title: 'Class Academic Convocation', date: '2026' },
    { id: '5', image: 'https://i.ibb.co/6cZ46S1g/VAGAMON.jpg', category: 'picnic', title: 'Vagamon Highlands Expedition', date: '2026' },
    { id: '6', image: 'https://i.ibb.co/NgVgwwHX/image1.jpg', category: 'events', title: 'Class Union Assembly in Auditorium', date: '2026' },
    { id: '7', image: 'https://i.ibb.co/bjG9ww0w/set-6.webp', category: 'events', title: 'Collegiate Cultural Meet', date: '2026' },
    { id: '8', image: 'https://i.ibb.co/B2qMrbzL/mission-60-QASWA.webp', category: 'events', title: 'Mission 60 QASWA Delegation', date: '2026' },
    { id: '9', image: 'https://i.ibb.co/Zzh6BVqh/set-8.webp', category: 'events', title: 'Campus Seminar Session', date: '2026' },
    { id: '10', image: 'https://i.ibb.co/zcT6w44/spor.webp', category: 'sports', title: 'Athletics Meet Grand Final', date: '2026' },
    { id: '11', image: 'https://i.ibb.co/GfQ03rdZ/set-3.webp', category: 'events', title: 'Union Workshop Collaboration', date: '2026' },
    { id: '12', image: 'https://i.ibb.co/RpStb2cD/HERALD.jpg', category: 'events', title: 'QASWA Herald Publication Launch', date: '2026' },
    { id: '13', image: 'https://i.ibb.co/7Nj8VXHy/image.jpg', category: 'events', title: 'Executive Council In Session', date: '2026' },
    { id: '14', image: 'https://i.ibb.co/3YQvPqLk/poster.jpg', category: 'picnic', title: 'Expedition Tour Poster', date: '2026' },
    { id: '15', image: 'https://i.ibb.co/jPTWpMzS/image-mount.png', category: 'picnic', title: 'Highland Mountain Ascent', date: '2026' },
    { id: '16', image: 'https://i.ibb.co/HwJ3BxM/QASWA.png', category: 'celebrations', title: 'QASWA Official Emblem Showcase', date: '2026' },
    { id: '17', image: 'https://i.ibb.co/2Y8pf7KF/work-7.png', category: 'events', title: 'Union Working Committee Dialogue', date: '2026' },
    { id: '18', image: 'https://i.ibb.co/GvwRrjrX/VAGAmon.webp', category: 'picnic', title: 'Vagamon Pine Valley Nature Trail', date: '2026' },
    { id: '19', image: 'sfadc_college_campus.jpg', category: 'events', title: 'SFADC Campus Historical View', date: '2026' },
    { id: '20', image: 'qaswa_members_banner.jpg', category: 'celebrations', title: 'Class Union United in Heritage', date: '2026' }
];

// Fallback baseline for PANGTHI Newspaper & Media Vault
const STATIC_FALLBACK_PANGTHI = [
    { id: 'p-1', image: 'https://i.ibb.co/RpStb2cD/HERALD.jpg', thumbUrl: 'https://i.ibb.co/RpStb2cD/HERALD.jpg', category: 'pangthi', title: 'PANGTHI Student Newspaper Inaugural Print Release', date: '2026' },
    { id: 'p-2', image: 'https://i.ibb.co/BV8npvgy/Work-8.png', thumbUrl: 'https://i.ibb.co/BV8npvgy/Work-8.png', category: 'pangthi', title: 'PANGTHI Editorial Committee Layout & Proofreading Session', date: '2026' },
    { id: 'p-3', image: 'https://i.ibb.co/2Y8pf7KF/work-7.png', thumbUrl: 'https://i.ibb.co/2Y8pf7KF/work-7.png', category: 'pangthi', title: 'PANGTHI Class Union Special Edition Discussion', date: '2026' },
    { id: 'p-4', image: 'https://i.ibb.co/bjG9ww0w/set-6.webp', thumbUrl: 'https://i.ibb.co/bjG9ww0w/set-6.webp', category: 'pangthi', title: 'PANGTHI Class Press Bureau In Action', date: '2026' }
];

let allGalleryPhotos = [];
let filteredGalleryPhotos = [];
let currentCategory = 'all';
let currentSearchQuery = '';
let currentLightboxIndex = 0;
let lightboxZoom = 1;
let displayedCount = 16;
const BATCH_SIZE = 16;
let toastTimeout = null;

document.addEventListener('DOMContentLoaded', () => {
    initGalleryData();
    initGalleryControls();
    initLightboxListeners();
    checkUrlFolderParam();
});

/* --- 1. INITIALIZE GALLERY DATA (FIRESTORE SYNC WITH STRICT ISOLATION) --- */
function initGalleryData() {
    const container = document.getElementById('gallery-container');
    if (!container) return;

    if (window.qaswaDB) {
        window.qaswaDB.collection('gallery')
            .orderBy('timestamp', 'desc')
            .onSnapshot(snapshot => {
                if (!snapshot.empty) {
                    allGalleryPhotos = [];
                    let hasPangthi = false;

                    snapshot.forEach(doc => {
                        const data = doc.data();
                        const rawCat = (data.category || 'events').toLowerCase().trim();
                        
                        // Strict category parsing:
                        let normalizedCat = 'events';
                        if (rawCat === 'pangthi' || rawCat.includes('pangthi')) {
                            normalizedCat = 'pangthi';
                            hasPangthi = true;
                        } else if (rawCat.includes('picnic') || rawCat.includes('tour')) {
                            normalizedCat = 'picnic';
                        } else if (rawCat.includes('meet') && !rawCat.includes('fest')) {
                            normalizedCat = 'meetings';
                        } else if (rawCat.includes('celebrat') || rawCat.includes('annivers')) {
                            normalizedCat = 'celebrations';
                        } else if (rawCat.includes('sport')) {
                            normalizedCat = 'sports';
                        } else {
                            normalizedCat = 'events';
                        }

                        allGalleryPhotos.push({
                            id: doc.id,
                            image: data.image || '',
                            thumb: data.thumbUrl || data.image || '',
                            category: normalizedCat,
                            title: data.caption || data.title || `${normalizedCat.toUpperCase()} Photograph`,
                            date: window.formatQaswaDate ? window.formatQaswaDate(data.timestamp) : '2026'
                        });
                    });

                    // Ensure baseline PANGTHI photos exist so folder is immediately rich
                    if (!hasPangthi) {
                        STATIC_FALLBACK_PANGTHI.forEach(p => {
                            allGalleryPhotos.push({ ...p, thumb: p.thumbUrl });
                        });
                    }
                } else {
                    allGalleryPhotos = [...STATIC_FALLBACK_GALLERY, ...STATIC_FALLBACK_PANGTHI.map(p => ({ ...p, thumb: p.thumbUrl }))];
                }
                applyFilters();
                updateCategoryCounts();
            }, err => {
                console.warn('Firestore gallery fallback:', err.message);
                allGalleryPhotos = [...STATIC_FALLBACK_GALLERY, ...STATIC_FALLBACK_PANGTHI.map(p => ({ ...p, thumb: p.thumbUrl }))];
                applyFilters();
                updateCategoryCounts();
            });
    } else {
        allGalleryPhotos = [...STATIC_FALLBACK_GALLERY, ...STATIC_FALLBACK_PANGTHI.map(p => ({ ...p, thumb: p.thumbUrl }))];
        applyFilters();
        updateCategoryCounts();
    }
}

/* --- 2. SEARCH & CATEGORY CONTROLS --- */
function initGalleryControls() {
    const searchInput = document.getElementById('gallery-search');
    if (searchInput) {
        // Support URL parameter query
        const urlParams = new URLSearchParams(window.location.search);
        const qParam = urlParams.get('q');
        if (qParam) {
            searchInput.value = qParam;
            currentSearchQuery = qParam.toLowerCase().trim();
            displayedCount = BATCH_SIZE;
            applyFilters();
        }

        searchInput.addEventListener('input', (e) => {
            currentSearchQuery = e.target.value.toLowerCase().trim();
            displayedCount = BATCH_SIZE;
            applyFilters();
        });
    }

    const filterPills = document.querySelectorAll('.gallery-filter-pill, .filter-btn');
    filterPills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            filterPills.forEach(p => p.classList.remove('active'));
            const targetPill = e.currentTarget;
            targetPill.classList.add('active');
            currentCategory = targetPill.getAttribute('data-category') || 'all';
            displayedCount = BATCH_SIZE;
            applyFilters();
        });
    });

    const loadMoreBtn = document.getElementById('load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            displayedCount += BATCH_SIZE;
            renderGalleryGrid();
        });
    }
}

function checkUrlFolderParam() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('folder') === 'pangthi' || params.get('category') === 'pangthi') {
        openFolder('pangthi');
    }
}

window.openFolder = function(folderName) {
    if (folderName === 'pangthi') {
        const filterPills = document.querySelectorAll('.gallery-filter-pill, .filter-btn');
        filterPills.forEach(p => p.classList.remove('active'));
        const pangthiPill = document.querySelector('[data-category="pangthi"]');
        if (pangthiPill) pangthiPill.classList.add('active');
        currentCategory = 'pangthi';
        displayedCount = BATCH_SIZE;
        applyFilters();

        const grid = document.getElementById('gallery-container');
        if (grid) {
            grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
};

window.closeFolder = function() {
    const filterPills = document.querySelectorAll('.gallery-filter-pill, .filter-btn');
    filterPills.forEach(p => p.classList.remove('active'));
    const allPill = document.querySelector('[data-category="all"]');
    if (allPill) allPill.classList.add('active');
    currentCategory = 'all';
    displayedCount = BATCH_SIZE;
    applyFilters();
};

function updateCategoryCounts() {
    const categories = ['events', 'picnic', 'meetings', 'celebrations', 'sports'];
    
    // STRICT RULE: "All Memories" count must NEVER count PANGTHI photos!
    const allMemoriesCount = allGalleryPhotos.filter(p => p.category !== 'pangthi').length;
    const countAllSpan = document.getElementById('count-all');
    if (countAllSpan) countAllSpan.innerText = allMemoriesCount;

    // Standard categories
    categories.forEach(cat => {
        const countSpan = document.getElementById(`count-${cat}`);
        if (countSpan) {
            const count = allGalleryPhotos.filter(p => p.category === cat).length;
            countSpan.innerText = count;
        }
    });

    // PANGTHI Folder count
    const pangthiCount = allGalleryPhotos.filter(p => p.category === 'pangthi').length;
    const countPangthiSpan = document.getElementById('count-pangthi');
    if (countPangthiSpan) countPangthiSpan.innerText = pangthiCount;

    const folderCountText = document.getElementById('folder-count-text');
    if (folderCountText) folderCountText.innerText = pangthiCount;
}

function applyFilters() {
    filteredGalleryPhotos = allGalleryPhotos.filter(photo => {
        let matchesCategory = false;

        if (currentCategory === 'all') {
            // STRICT RULE: PANGTHI photos must NEVER appear in the general "All Memories" section
            matchesCategory = (photo.category !== 'pangthi');
        } else if (currentCategory === 'pangthi') {
            // In PANGTHI folder, ONLY show PANGTHI photos
            matchesCategory = (photo.category === 'pangthi');
        } else {
            // In any other specific category (events, picnic, etc.), strictly enforce category and non-pangthi
            matchesCategory = (photo.category === currentCategory && photo.category !== 'pangthi');
        }

        const matchesSearch = !currentSearchQuery || 
            (photo.title && photo.title.toLowerCase().includes(currentSearchQuery)) ||
            (photo.category && photo.category.toLowerCase().includes(currentSearchQuery));
        return matchesCategory && matchesSearch;
    });

    // Toggle active folder banner visibility
    const folderBreadcrumb = document.getElementById('folder-active-breadcrumb');
    if (folderBreadcrumb) {
        folderBreadcrumb.style.display = (currentCategory === 'pangthi') ? 'flex' : 'none';
    }

    renderGalleryGrid();
}

/* --- 3. RENDER 4-COLUMN GALLERY GRID --- */
function renderGalleryGrid() {
    const container = document.getElementById('gallery-container');
    const loadMoreWrap = document.getElementById('load-more-wrap');
    if (!container) return;

    if (filteredGalleryPhotos.length === 0) {
        if (currentCategory === 'pangthi') {
            container.innerHTML = `
                <div class="gallery-empty-state" style="grid-column: 1 / -1; text-align: center; padding: 48px 20px;">
                    <i class="fas fa-folder-open" style="font-size: 2.8rem; color: #D97706; margin-bottom: 12px; display: block;"></i>
                    <h3 style="font-family:'Playfair Display',serif; color:#163E32; margin-bottom:8px;">PANGTHI Archive Folder is Empty</h3>
                    <p style="color:#55685F; max-width:440px; margin:0 auto 16px;">Photos uploaded to the PANGTHI category in the Admin Media Vault will appear exclusively here.</p>
                    <button class="btn-folder-return" onclick="closeFolder()"><i class="fas fa-arrow-left"></i> Return to All Memories</button>
                </div>
            `;
        } else {
            container.innerHTML = `
                <div class="gallery-empty-state" style="grid-column: 1 / -1; text-align: center; padding: 48px 20px;">
                    <i class="fas fa-images" style="font-size: 2.8rem; color: #C6932B; margin-bottom: 12px; display: block;"></i>
                    <h3 style="font-family:'Playfair Display',serif; color:#163E32; margin-bottom:8px;">No Photographs Found</h3>
                    <p style="color:#55685F;">No photographs matched your query "${window.sanitizeHTML(currentSearchQuery)}".</p>
                </div>
            `;
        }
        if (loadMoreWrap) loadMoreWrap.style.display = 'none';
        return;
    }

    const photosToDisplay = filteredGalleryPhotos.slice(0, displayedCount);

    let html = '';
    photosToDisplay.forEach((photo, index) => {
        let badgeLabel = photo.category.toUpperCase();
        if (photo.category === 'picnic') badgeLabel = 'PICNIC & TOURS';
        if (photo.category === 'pangthi') badgeLabel = 'PANGTHI ARCHIVE';

        const isPangthi = (photo.category === 'pangthi');

        html += `
            <div class="qaswa-gallery-card show ${isPangthi ? 'card-pangthi-theme' : ''}" onclick="openGalleryLightbox(${index})">
                <span class="gallery-card-badge ${isPangthi ? 'badge-gold-pangthi' : ''}">${badgeLabel}</span>
                <img src="${photo.thumb || photo.image}" alt="${window.sanitizeHTML(photo.title)}" class="gallery-card-img" loading="lazy" onerror="this.onerror=null; this.src='sfadc_college_campus.jpg';">
                <div class="gallery-card-overlay">
                    <div class="gallery-card-zoom-icon">
                        <i class="fas fa-search-plus"></i>
                    </div>
                </div>
                ${isPangthi ? `<div class="gallery-card-caption-strip"><span>${window.sanitizeHTML(photo.title)}</span></div>` : ''}
            </div>
        `;
    });

    container.innerHTML = html;

    // Show or hide Load More button
    if (loadMoreWrap) {
        loadMoreWrap.style.display = (displayedCount < filteredGalleryPhotos.length) ? 'block' : 'none';
    }

    // Staggered reveal animation
    observeGalleryCards();
}

function observeGalleryCards() {
    const cards = document.querySelectorAll('.qaswa-gallery-card');
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry, idx) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('show');
                }, idx * 30);
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.05 });

    cards.forEach(card => observer.observe(card));
}

/* --- 4. FULL-SCREEN LIGHTBOX ENGINE --- */
function initLightboxListeners() {
    const overlay = document.getElementById('galleryLightboxModal');
    if (!overlay) return;

    // Close on background click
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.classList.contains('gallery-lightbox-dialog')) {
            closeGalleryLightbox();
        }
    });

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
        if (!overlay.classList.contains('active')) return;
        if (e.key === 'Escape') closeGalleryLightbox();
        else if (e.key === 'ArrowRight') nextGalleryImage();
        else if (e.key === 'ArrowLeft') prevGalleryImage();
        else if (e.key === '+' || e.key === '=') zoomInGallery();
        else if (e.key === '-') zoomOutGallery();
    });

    // Mobile touch swipe
    let touchStartX = 0;
    let touchStartY = 0;
    overlay.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }
    }, { passive: true });

    overlay.addEventListener('touchend', (e) => {
        if (e.changedTouches.length === 1) {
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;

            if (Math.abs(diffX) > 45 && Math.abs(diffY) < 60) {
                if (diffX < 0) nextGalleryImage();
                else prevGalleryImage();
            }
        }
    }, { passive: true });
}

window.openGalleryLightbox = function(index) {
    if (!filteredGalleryPhotos[index]) return;
    currentLightboxIndex = index;
    lightboxZoom = 1;

    const overlay = document.getElementById('galleryLightboxModal');
    updateLightboxStage();

    if (overlay) {
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
};

window.closeGalleryLightbox = function() {
    const overlay = document.getElementById('galleryLightboxModal');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        lightboxZoom = 1;
        const img = document.getElementById('galleryLightboxImg');
        if (img) img.style.transform = 'scale(1)';
    }
};

window.nextGalleryImage = function() {
    if (filteredGalleryPhotos.length <= 1) return;
    currentLightboxIndex = (currentLightboxIndex + 1) % filteredGalleryPhotos.length;
    lightboxZoom = 1;
    updateLightboxStage();
};

window.prevGalleryImage = function() {
    if (filteredGalleryPhotos.length <= 1) return;
    currentLightboxIndex = (currentLightboxIndex - 1 + filteredGalleryPhotos.length) % filteredGalleryPhotos.length;
    lightboxZoom = 1;
    updateLightboxStage();
};

window.zoomInGallery = function() {
    if (lightboxZoom < 2.5) {
        lightboxZoom += 0.25;
        const img = document.getElementById('galleryLightboxImg');
        if (img) img.style.transform = `scale(${lightboxZoom})`;
    }
};

window.zoomOutGallery = function() {
    if (lightboxZoom > 0.75) {
        lightboxZoom -= 0.25;
        const img = document.getElementById('galleryLightboxImg');
        if (img) img.style.transform = `scale(${lightboxZoom})`;
    }
};

window.shareGalleryPhoto = function() {
    const photo = filteredGalleryPhotos[currentLightboxIndex];
    if (!photo) return;
    const shareUrl = photo.image;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(() => {
            showGalleryToast('✓ Link copied to clipboard!');
        }).catch(() => {
            showGalleryToast('✓ Photo ready to share!');
        });
    } else {
        showGalleryToast('✓ Photo ready to share!');
    }
};

function updateLightboxStage() {
    const photo = filteredGalleryPhotos[currentLightboxIndex];
    if (!photo) return;

    const img = document.getElementById('galleryLightboxImg');
    const counter = document.getElementById('galleryLightboxCounter');
    const download = document.getElementById('galleryLightboxDownload');

    if (img) {
        img.style.transform = 'scale(1)';
        img.src = photo.image;
        img.alt = photo.title || 'QASWA Memory';
    }
    if (counter) {
        counter.innerText = `${currentLightboxIndex + 1} / ${filteredGalleryPhotos.length}`;
    }
    if (download) {
        download.href = photo.image;
        download.setAttribute('download', `qaswa-memory-${photo.id || currentLightboxIndex}.jpg`);
    }
}

function showGalleryToast(msg) {
    let toast = document.getElementById('galleryToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'galleryToast';
        toast.className = 'gallery-toast';
        document.body.appendChild(toast);
    }
    toast.innerText = msg;
    toast.classList.add('show');

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// Security HTML sanitization helper
if (!window.sanitizeHTML) {
    window.sanitizeHTML = function(str) {
        if (typeof str !== 'string') return '';
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    };
}
