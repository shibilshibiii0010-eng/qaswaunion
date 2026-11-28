/**
 * QASWA Achievements Showcase Controller
 * Live synchronization with Firestore 'achievements' collection,
 * featured banner highlight, category filtering, search, and certificate modal.
 */

const BASELINE_ACHIEVEMENTS = [
    {
        id: 'ach_1',
        title: 'University Inter-Collegiate Arts Fest Overall Runners-Up',
        studentOrTeam: 'QASWA Cultural Delegation',
        category: 'Arts and Cultural Achievements',
        award: 'Overall Runners-Up Trophy',
        date: '2026-03-18',
        description: 'Outstanding performance across group singing, mime, literary events, and classical stage performances at the annual university arts conclave.',
        image: 'https://i.ibb.co/HwJ3BxM/QASWA.png',
        certificateUrl: 'https://i.ibb.co/HwJ3BxM/QASWA.png',
        featured: true,
        order: 1
    },
    {
        id: 'ach_2',
        title: 'Calicut University Athletic Meet 4x100m Gold',
        studentOrTeam: 'QASWA Sprint Squad (Rinshad, Mis\'ab, Rayyan, Sahal)',
        category: 'Sports Achievements',
        award: 'Gold Medal & Record Certificate',
        date: '2026-02-12',
        description: 'Secured first position with collegiate record timing in the men\'s 4x100m relay at the University Stadium.',
        image: 'https://i.ibb.co/2Y8pf7KF/work-7.png',
        certificateUrl: 'https://i.ibb.co/2Y8pf7KF/work-7.png',
        featured: true,
        order: 2
    },
    {
        id: 'ach_3',
        title: 'State Level Cloud Architecture & Coding Hackathon',
        studentOrTeam: 'QASWA Developer Syndicate (Shibil, Yahqoob)',
        category: 'Academic Achievements',
        award: 'First Prize & Cash Citation',
        date: '2026-04-10',
        description: 'Developed an innovative distributed student union administration engine featuring edge WebP caching and real-time syncing.',
        image: 'https://i.ibb.co/BV8npvgy/Work-8.png',
        certificateUrl: 'https://i.ibb.co/BV8npvgy/Work-8.png',
        featured: true,
        order: 3
    },
    {
        id: 'ach_4',
        title: 'Distinguished Collegiate Governance & Welfare Award',
        studentOrTeam: 'QASWA Executive Council 2025-2026',
        category: 'Awards and Recognitions',
        award: 'Institutional Best Class Union Award',
        date: '2026-01-22',
        description: 'Honored by college authorities for 100% transparent budget auditing, student welfare initiatives, and successful class expeditions.',
        image: 'https://i.ibb.co/RpStb2cD/HERALD.jpg',
        certificateUrl: 'https://i.ibb.co/RpStb2cD/HERALD.jpg',
        featured: true,
        order: 4
    },
    {
        id: 'ach_5',
        title: 'Inter-Batch Football Championship Trophy',
        studentOrTeam: 'QASWA Football XI',
        category: 'Sports Achievements',
        award: 'Champions Trophy',
        date: '2025-11-28',
        description: 'Undefeated championship run culminating in a 3-1 victory in the tournament final at the campus sports arena.',
        image: 'https://i.ibb.co/6cZ46S1g/VAGAMON.jpg',
        certificateUrl: '',
        featured: false,
        order: 5
    },
    {
        id: 'ach_6',
        title: 'Inter-Collegiate Parliamentary Debate Best Speaker',
        studentOrTeam: 'Musthafa',
        category: 'Competition Winners',
        award: 'Best Orator Citation',
        date: '2025-10-15',
        description: 'Awarded top ranking among 32 collegiate debate delegations in the Parliamentary Debate Championship.',
        image: 'https://i.ibb.co/NgVgwwHX/image1.jpg',
        certificateUrl: '',
        featured: false,
        order: 6
    },
    {
        id: 'ach_7',
        title: 'State Merit Collegiate Scholar Award',
        studentOrTeam: 'Adhil',
        category: 'Individual Achievements',
        award: 'Merit Scholar Citation & Medal',
        date: '2025-12-05',
        description: 'Awarded highest grade-point average and academic proficiency in regional collegiate examinations.',
        image: '484.JPG',
        certificateUrl: '',
        featured: false,
        order: 7
    },
    {
        id: 'ach_8',
        title: 'South Zone Collegiate Mime & Skit Championship',
        studentOrTeam: 'QASWA Theater Guild',
        category: 'Group Achievements',
        award: 'First Prize Trophy',
        date: '2025-09-20',
        description: 'Clinched gold trophy for outstanding satirical social drama at the South Zone inter-university competition.',
        image: 'https://i.ibb.co/6cZ46S1g/VAGAMON.jpg',
        certificateUrl: '',
        featured: false,
        order: 8
    },
    {
        id: 'ach_9',
        title: 'Community Social Welfare & Blood Donor Citadel Citation',
        studentOrTeam: 'QASWA Union Red Cross Wing',
        category: 'Special Achievements',
        award: 'State Humanitarian Citation',
        date: '2025-08-14',
        description: 'Mobilized over 150 student blood donations during emergency state medical outreach drives.',
        image: 'qaswa.jpg',
        certificateUrl: '',
        featured: false,
        order: 9
    }
];

let allAchievements = [...BASELINE_ACHIEVEMENTS];
let filteredAchievements = [...BASELINE_ACHIEVEMENTS];
let activeAchCategory = 'all';
let achSearchQuery = '';

// Full-screen Image Viewer State
let achViewerPhotos = [];
let currentAchViewerIndex = 0;
const ZOOM_LEVELS = [1, 1.4, 1.9, 2.5, 3.2];
let zoomIndex = 0;
let panX = 0;
let panY = 0;
let isPanning = false;
let startPanX = 0;
let startPanY = 0;

document.addEventListener('DOMContentLoaded', () => {
    initAchievementsData();
    initAchievementsControls();
    initAchievementViewer();
});

/* --- 1. INITIALIZE DATA FROM FIRESTORE --- */
function initAchievementsData() {
    const grid = document.getElementById('achievements-grid');
    if (!grid) return;

    if (window.qaswaDB) {
        window.qaswaDB.collection('achievements')
            .orderBy('date', 'desc')
            .onSnapshot(snap => {
                if (!snap.empty) {
                    allAchievements = [];
                    snap.forEach(doc => {
                        const d = doc.data();
                        if (d.active === false) return; // Hide deactivated honors
                        allAchievements.push({
                            id: doc.id,
                            title: d.title || 'Collegiate Honor',
                            studentOrTeam: d.studentOrTeam || 'QASWA Class Union',
                            category: d.category || 'Awards and Recognitions',
                            award: d.award || 'Honor Citation',
                            date: d.date || '2026',
                            description: d.description || 'Recognized for distinguished collegiate excellence.',
                            image: d.image || 'https://i.ibb.co/HwJ3BxM/QASWA.png',
                            certificateUrl: d.certificateUrl || '',
                            featured: d.featured || false,
                            order: d.order || 99
                        });
                    });
                    allAchievements.sort((x, y) => (x.order || 99) - (y.order || 99));
                } else {
                    allAchievements = [...BASELINE_ACHIEVEMENTS];
                }
                renderFeaturedBanner();
                applyAchFilters();
                updateAchCounts();
                buildViewerPhotosList();
            }, err => {
                console.warn('Firestore achievements fallback:', err.message);
                allAchievements = [...BASELINE_ACHIEVEMENTS];
                renderFeaturedBanner();
                applyAchFilters();
                updateAchCounts();
                buildViewerPhotosList();
            });
    } else {
        allAchievements = [...BASELINE_ACHIEVEMENTS];
        renderFeaturedBanner();
        applyAchFilters();
        updateAchCounts();
        buildViewerPhotosList();
    }
}

/* --- 2. RENDER TOP FEATURED BANNER --- */
function renderFeaturedBanner() {
    const bannerContainer = document.getElementById('featured-achievement-banner');
    if (!bannerContainer) return;

    const featuredItem = allAchievements.find(a => a.featured) || allAchievements[0];
    if (!featuredItem) {
        bannerContainer.style.display = 'none';
        return;
    }

    bannerContainer.innerHTML = `
        <div class="achievement-featured-content">
            <div class="event-spotlight-badge">
                <i class="fas fa-crown"></i> Featured Institutional Honor
            </div>
            <h2 style="font-size: 2.2rem; font-weight: 800; color: #FFFFFF; margin-bottom: 12px; line-height: 1.2;">
                ${window.sanitizeHTML(featuredItem.title)}
            </h2>
            <div style="font-size: 1.05rem; font-weight: 600; color: var(--gold-400); margin-bottom: 14px;">
                <i class="fas fa-medal"></i> ${window.sanitizeHTML(featuredItem.award)} • ${window.sanitizeHTML(featuredItem.studentOrTeam)}
            </div>
            <p style="color: var(--slate-300); font-size: 0.96rem; line-height: 1.6; margin-bottom: 24px; max-width: 600px;">
                ${window.sanitizeHTML(featuredItem.description)}
            </p>
            <div class="event-meta-row" style="margin-bottom: 0;">
                <span><i class="far fa-calendar-alt"></i> <strong>${window.sanitizeHTML(featuredItem.date)}</strong></span>
                <span><i class="fas fa-tag"></i> <strong>${window.sanitizeHTML(featuredItem.category)}</strong></span>
            </div>
        </div>
        <div class="achievement-featured-img-wrap" onclick="openAchievementViewerById('${featuredItem.id}')" title="Click to view full-screen photograph">
            <img src="${featuredItem.image}" alt="${window.sanitizeHTML(featuredItem.title)}" loading="lazy">
            <div class="photo-zoom-hint" title="Full-screen view"><i class="fas fa-search-plus"></i></div>
        </div>
    `;
    bannerContainer.style.display = 'grid';
}

/* --- 3. SEARCH & CATEGORY CONTROLS --- */
function initAchievementsControls() {
    const searchInput = document.getElementById('ach-search-input');
    if (searchInput) {
        // Support URL parameter query
        const urlParams = new URLSearchParams(window.location.search);
        const qParam = urlParams.get('q');
        if (qParam) {
            searchInput.value = qParam;
            achSearchQuery = qParam.toLowerCase().trim();
        }

        searchInput.addEventListener('input', (e) => {
            achSearchQuery = e.target.value.toLowerCase().trim();
            applyAchFilters();
        });
    }

    const catButtons = document.querySelectorAll('.ach-filter-btn');
    catButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            catButtons.forEach(b => b.classList.remove('active'));
            const targetBtn = e.currentTarget;
            targetBtn.classList.add('active');
            activeAchCategory = targetBtn.getAttribute('data-cat') || 'all';
            applyAchFilters();
        });
    });
}

function updateAchCounts() {
    const countAll = document.getElementById('count-ach-all');
    if (countAll) countAll.innerText = allAchievements.length;
}

function applyAchFilters() {
    filteredAchievements = allAchievements.filter(a => {
        const matchesCategory = activeAchCategory === 'all' || 
            (a.category && a.category.toLowerCase().includes(activeAchCategory.toLowerCase()));

        const matchesSearch = !achSearchQuery ||
            a.title.toLowerCase().includes(achSearchQuery) ||
            a.studentOrTeam.toLowerCase().includes(achSearchQuery) ||
            a.award.toLowerCase().includes(achSearchQuery) ||
            a.category.toLowerCase().includes(achSearchQuery) ||
            a.description.toLowerCase().includes(achSearchQuery);

        return matchesCategory && matchesSearch;
    });

    renderAchievementsGrid();
    buildViewerPhotosList();
}

/* --- 4. RENDER GRID --- */
function renderAchievementsGrid() {
    const grid = document.getElementById('achievements-grid');
    if (!grid) return;

    if (filteredAchievements.length === 0) {
        grid.innerHTML = `
            <div class="gallery-empty-state">
                <i class="fas fa-award"></i>
                <h3>No Achievements Found</h3>
                <p>No honors or recognitions matched your query "${window.sanitizeHTML(achSearchQuery)}".</p>
            </div>
        `;
        return;
    }

    let html = '';
    filteredAchievements.forEach((a, idx) => {
        html += `
            <div class="achievement-card">
                <div class="achievement-img-wrap" onclick="openAchievementViewerById('${a.id}')" title="Click to view full-screen photograph">
                    <img src="${a.image}" alt="${window.sanitizeHTML(a.title)}" loading="lazy">
                    <div class="photo-zoom-hint" title="Full-screen view"><i class="fas fa-search-plus"></i></div>
                    <span class="achievement-award-chip"><i class="fas fa-trophy"></i> ${window.sanitizeHTML(a.award)}</span>
                </div>
                <div class="achievement-card-body">
                    <span class="achievement-card-category">${window.sanitizeHTML(a.category)}</span>
                    <h3>${window.sanitizeHTML(a.title)}</h3>
                    <div class="achievement-team"><i class="fas fa-users" style="color:var(--gold-500);"></i> ${window.sanitizeHTML(a.studentOrTeam)}</div>
                    <p class="achievement-desc">${window.sanitizeHTML(a.description)}</p>
                    ${a.certificateUrl ? `
                        <div style="margin-top: 10px;">
                            <button class="btn-cert-preview" onclick="handleCertificateClick(event, '${window.sanitizeHTML(a.certificateUrl)}', '${window.sanitizeHTML(a.title)}', '${a.id}')">
                                <i class="fas fa-certificate"></i> View Certificate
                            </button>
                        </div>
                    ` : ''}
                    <div class="achievement-card-footer" style="margin-top: auto; padding-top: 14px;">
                        <span><i class="far fa-calendar-alt"></i> ${window.sanitizeHTML(a.date)}</span>
                        <span style="font-weight:700; color:var(--emerald-600);"><i class="fas fa-check-circle"></i> Verified</span>
                    </div>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;
}

/* --- 5. BUILD VIEWER PHOTOS LIST --- */
function buildViewerPhotosList() {
    const list = filteredAchievements.length > 0 ? filteredAchievements : allAchievements;
    achViewerPhotos = [];

    list.forEach(a => {
        // Primary achievement photograph
        if (a.image) {
            achViewerPhotos.push({
                id: a.id,
                title: a.title,
                award: a.award,
                studentOrTeam: a.studentOrTeam,
                category: a.category,
                date: a.date,
                description: a.description,
                image: a.image,
                type: 'photo'
            });
        }

        // Secondary certificate photograph if image format
        if (a.certificateUrl && isImageUrl(a.certificateUrl) && a.certificateUrl !== a.image) {
            achViewerPhotos.push({
                id: a.id + '_cert',
                parentAchId: a.id,
                title: `${a.title} (Official Certificate)`,
                award: a.award,
                studentOrTeam: a.studentOrTeam,
                category: `${a.category} • Certificate`,
                date: a.date,
                description: `Official collegiate honor citation certificate for ${a.title}.`,
                image: a.certificateUrl,
                type: 'certificate'
            });
        }
    });
}

function isImageUrl(url) {
    if (!url) return false;
    const cleanUrl = url.split('?')[0].toLowerCase();
    return cleanUrl.endsWith('.jpg') || cleanUrl.endsWith('.jpeg') || 
           cleanUrl.endsWith('.png') || cleanUrl.endsWith('.webp') || 
           cleanUrl.endsWith('.gif') || cleanUrl.endsWith('.svg') ||
           cleanUrl.includes('i.ibb.co') || cleanUrl.includes('firebasestorage');
}

/* --- 6. FULL-SCREEN IMAGE VIEWER CONTROLLER --- */
function openAchievementViewerById(id, type = 'photo') {
    if (!achViewerPhotos.length) {
        buildViewerPhotosList();
    }
    let idx = achViewerPhotos.findIndex(p => p.id === id || (p.parentAchId === id && p.type === type));
    if (idx === -1) {
        idx = achViewerPhotos.findIndex(p => p.id === id);
    }
    if (idx === -1) idx = 0;
    openAchievementViewer(idx);
}

function openAchievementViewer(index) {
    if (!achViewerPhotos.length) {
        buildViewerPhotosList();
    }
    if (!achViewerPhotos[index]) return;

    currentAchViewerIndex = index;
    const overlay = document.getElementById('ach-viewer-overlay');
    if (!overlay) return;

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    resetAchievementZoom();
    updateViewerDisplay();
}

function closeAchievementViewer() {
    const overlay = document.getElementById('ach-viewer-overlay');
    if (!overlay) return;

    overlay.classList.remove('active');
    document.body.style.overflow = '';

    resetAchievementZoom();

    // Exit fullscreen if browser is currently fullscreen
    if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        }
    }
}

function updateViewerDisplay() {
    const photo = achViewerPhotos[currentAchViewerIndex];
    if (!photo) return;

    const imgEl = document.getElementById('ach-viewer-img');
    const spinner = document.getElementById('ach-viewer-spinner');
    const errorEl = document.getElementById('ach-viewer-error');
    const counterEl = document.getElementById('ach-viewer-counter');
    const badgeEl = document.getElementById('ach-viewer-badge');
    const titleEl = document.getElementById('ach-viewer-title');
    const awardEl = document.getElementById('ach-viewer-award');
    const studentEl = document.getElementById('ach-viewer-student');
    const dateEl = document.getElementById('ach-viewer-date');
    const downloadBtn = document.getElementById('ach-btn-download');

    if (counterEl) {
        counterEl.innerText = `${currentAchViewerIndex + 1} / ${achViewerPhotos.length}`;
    }
    if (badgeEl) {
        badgeEl.innerText = (photo.category || 'HONOR').split(' ')[0].toUpperCase();
    }
    if (titleEl) {
        titleEl.innerText = photo.title || 'Union Achievement';
    }
    if (awardEl) {
        awardEl.innerHTML = `<i class="fas fa-trophy"></i> ${window.sanitizeHTML(photo.award || 'Honor Citation')}`;
    }
    if (studentEl) {
        studentEl.innerHTML = `<i class="fas fa-users"></i> ${window.sanitizeHTML(photo.studentOrTeam || 'Class Union')}`;
    }
    if (dateEl) {
        dateEl.innerHTML = `<i class="far fa-calendar-alt"></i> ${window.sanitizeHTML(photo.date || 'Verified')}`;
    }
    if (downloadBtn) {
        downloadBtn.href = photo.image;
        downloadBtn.setAttribute('download', `qaswa-achievement-${photo.id || currentAchViewerIndex + 1}.jpg`);
    }

    // Reset Zoom for the new photo
    resetAchievementZoom();

    // Load Image with graceful Spinner & Error handling
    if (imgEl) {
        imgEl.style.opacity = '0';
        if (spinner) spinner.style.display = 'flex';
        if (errorEl) errorEl.style.display = 'none';

        const preloader = new Image();
        preloader.src = photo.image;

        preloader.onload = () => {
            imgEl.src = photo.image;
            imgEl.style.opacity = '1';
            if (spinner) spinner.style.display = 'none';
            if (errorEl) errorEl.style.display = 'none';
        };

        preloader.onerror = () => {
            if (spinner) spinner.style.display = 'none';
            if (errorEl) errorEl.style.display = 'flex';
            imgEl.style.opacity = '0';
        };
    }
}

function nextAchievementImage(event) {
    if (event) event.stopPropagation();
    if (achViewerPhotos.length <= 1) return;
    currentAchViewerIndex = (currentAchViewerIndex + 1) % achViewerPhotos.length;
    updateViewerDisplay();
}

function prevAchievementImage(event) {
    if (event) event.stopPropagation();
    if (achViewerPhotos.length <= 1) return;
    currentAchViewerIndex = (currentAchViewerIndex - 1 + achViewerPhotos.length) % achViewerPhotos.length;
    updateViewerDisplay();
}

/* --- 7. ZOOM & PAN ENGINE --- */
function zoomInAchievementImage() {
    if (zoomIndex < ZOOM_LEVELS.length - 1) {
        zoomIndex++;
        applyZoomTransform();
    }
}

function zoomOutAchievementImage() {
    if (zoomIndex > 0) {
        zoomIndex--;
        applyZoomTransform();
    }
}

function resetAchievementZoom() {
    zoomIndex = 0;
    panX = 0;
    panY = 0;
    applyZoomTransform();
}

function applyZoomTransform() {
    const imgEl = document.getElementById('ach-viewer-img');
    if (!imgEl) return;

    const scale = ZOOM_LEVELS[zoomIndex];
    if (scale === 1) {
        panX = 0;
        panY = 0;
        imgEl.classList.remove('zoomed');
    } else {
        imgEl.classList.add('zoomed');
    }

    imgEl.style.transform = `scale(${scale}) translate(${panX}px, ${panY}px)`;
}

/* --- 8. FULLSCREEN TOGGLE --- */
function toggleAchievementFullscreen() {
    const overlay = document.getElementById('ach-viewer-overlay');
    const fsBtn = document.getElementById('ach-btn-fullscreen');
    if (!overlay) return;

    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (overlay.requestFullscreen) {
            overlay.requestFullscreen().catch(() => {});
        } else if (overlay.webkitRequestFullscreen) {
            overlay.webkitRequestFullscreen();
        }
        if (fsBtn) fsBtn.innerHTML = '<i class="fas fa-compress"></i>';
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        }
        if (fsBtn) fsBtn.innerHTML = '<i class="fas fa-expand"></i>';
    }
}

// Sync fullscreen button icon with browser state
document.addEventListener('fullscreenchange', () => {
    const fsBtn = document.getElementById('ach-btn-fullscreen');
    if (fsBtn) {
        fsBtn.innerHTML = document.fullscreenElement ? '<i class="fas fa-compress"></i>' : '<i class="fas fa-expand"></i>';
    }
});

/* --- 9. EVENT LISTENERS: KEYBOARD, TOUCH, PAN & CLICKS --- */
function initAchievementViewer() {
    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        const overlay = document.getElementById('ach-viewer-overlay');
        if (!overlay || !overlay.classList.contains('active')) return;

        if (e.key === 'Escape') closeAchievementViewer();
        if (e.key === 'ArrowRight') nextAchievementImage();
        if (e.key === 'ArrowLeft') prevAchievementImage();
        if (e.key === '+' || e.key === '=') zoomInAchievementImage();
        if (e.key === '-' || e.key === '_') zoomOutAchievementImage();
        if (e.key === '0') resetAchievementZoom();
        if (e.key === 'f' || e.key === 'F') toggleAchievementFullscreen();
    });

    // Touch & Swipe Controls
    const stage = document.getElementById('ach-viewer-stage');
    const imgEl = document.getElementById('ach-viewer-img');

    if (stage) {
        let touchStartX = 0;
        let touchStartY = 0;
        let touchStartTime = 0;

        stage.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
                touchStartTime = Date.now();

                // If zoomed, start pan
                if (zoomIndex > 0) {
                    isPanning = true;
                    startPanX = touchStartX - panX;
                    startPanY = touchStartY - panY;
                }
            }
        }, { passive: true });

        stage.addEventListener('touchmove', (e) => {
            if (isPanning && zoomIndex > 0 && e.touches.length === 1) {
                const currentX = e.touches[0].clientX;
                const currentY = e.touches[0].clientY;
                panX = (currentX - startPanX) * 0.7;
                panY = (currentY - startPanY) * 0.7;
                applyZoomTransform();
            }
        }, { passive: true });

        stage.addEventListener('touchend', (e) => {
            if (isPanning) {
                isPanning = false;
            }

            if (zoomIndex === 0 && e.changedTouches.length === 1) {
                const touchEndX = e.changedTouches[0].clientX;
                const touchEndY = e.changedTouches[0].clientY;
                const diffX = touchEndX - touchStartX;
                const diffY = touchEndY - touchStartY;
                const elapsed = Date.now() - touchStartTime;

                // Horizontal Swipe
                if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY) && elapsed < 500) {
                    if (diffX < 0) nextAchievementImage();
                    else prevAchievementImage();
                } 
                // Vertical Swipe Down to Close
                else if (diffY > 80 && Math.abs(diffY) > Math.abs(diffX) * 1.5 && elapsed < 600) {
                    closeAchievementViewer();
                }
            }
        }, { passive: true });
    }

    // Mouse Drag Panning when Zoomed
    if (imgEl) {
        imgEl.addEventListener('mousedown', (e) => {
            if (zoomIndex > 0) {
                e.preventDefault();
                isPanning = true;
                startPanX = e.clientX - panX;
                startPanY = e.clientY - panY;
                imgEl.style.transition = 'none';
            }
        });

        window.addEventListener('mousemove', (e) => {
            if (isPanning && zoomIndex > 0) {
                panX = e.clientX - startPanX;
                panY = e.clientY - startPanY;
                const scale = ZOOM_LEVELS[zoomIndex];
                imgEl.style.transform = `scale(${scale}) translate(${panX}px, ${panY}px)`;
            }
        });

        window.addEventListener('mouseup', () => {
            if (isPanning) {
                isPanning = false;
                if (imgEl) imgEl.style.transition = 'transform 0.22s cubic-bezier(0.2, 0, 0.2, 1)';
            }
        });

        // Double-click / double-tap to toggle zoom (1x <-> 2x)
        let lastTap = 0;
        imgEl.addEventListener('click', (e) => {
            e.stopPropagation();
            const now = Date.now();
            if (now - lastTap < 300) {
                // Double tap detected
                if (zoomIndex === 0) {
                    zoomIndex = 2; // Jump to 1.9x
                } else {
                    zoomIndex = 0; // Reset to 1x
                }
                applyZoomTransform();
            }
            lastTap = now;
        });
    }
}

// Stage background click (outside image) closes viewer
function handleStageClick(event) {
    const stage = document.getElementById('ach-viewer-stage');
    const viewport = document.getElementById('ach-viewer-viewport');
    const container = document.getElementById('ach-viewer-img-container');
    
    // Close only when clicking the backdrop, not controls or the image
    if (event.target === stage || event.target === viewport || event.target === container) {
        closeAchievementViewer();
    }
}

/* --- 10. CERTIFICATE CLICK ROUTER --- */
function handleCertificateClick(event, url, title, achId) {
    if (event) event.stopPropagation();

    // If certificate is an image format, open in the full-screen photo viewer!
    if (isImageUrl(url)) {
        openAchievementViewerById(achId, 'certificate');
    } else {
        openCertificateModal(url, title);
    }
}

/* --- 11. CERTIFICATE PREVIEW MODAL (FOR PDFS/DOCS) --- */
function openCertificateModal(url, title) {
    const modal = document.getElementById('certificate-modal');
    const titleEl = document.getElementById('cert-modal-title');
    const imgEl = document.getElementById('cert-modal-img');
    const iframeEl = document.getElementById('cert-modal-iframe');
    const downloadBtn = document.getElementById('cert-download-link');

    if (!modal) {
        window.open(url, '_blank');
        return;
    }

    if (titleEl) titleEl.innerText = title || 'Official Collegiate Certificate';
    if (downloadBtn) {
        downloadBtn.href = url;
    }

    const isPdf = url.toLowerCase().includes('.pdf');
    if (isPdf) {
        if (imgEl) imgEl.style.display = 'none';
        if (iframeEl) {
            iframeEl.style.display = 'block';
            iframeEl.src = url;
        }
    } else {
        if (iframeEl) iframeEl.style.display = 'none';
        if (imgEl) {
            imgEl.style.display = 'block';
            imgEl.src = url;
        }
    }

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeCertificateModal() {
    const modal = document.getElementById('certificate-modal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
        const iframeEl = document.getElementById('cert-modal-iframe');
        if (iframeEl) iframeEl.src = '';
    }
}

// Global exposure for HTML onclick attributes
window.openAchievementViewer = openAchievementViewer;
window.openAchievementViewerById = openAchievementViewerById;
window.closeAchievementViewer = closeAchievementViewer;
window.nextAchievementImage = nextAchievementImage;
window.prevAchievementImage = prevAchievementImage;
window.zoomInAchievementImage = zoomInAchievementImage;
window.zoomOutAchievementImage = zoomOutAchievementImage;
window.resetAchievementZoom = resetAchievementZoom;
window.toggleAchievementFullscreen = toggleAchievementFullscreen;
window.handleStageClick = handleStageClick;
window.handleCertificateClick = handleCertificateClick;
window.openCertificateModal = openCertificateModal;
window.closeCertificateModal = closeCertificateModal;

