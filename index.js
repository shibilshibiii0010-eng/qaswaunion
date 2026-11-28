/**
 * QASWA ULTIMATE OFFICIAL PLATFORM ENGINE - HOMEPAGE CONTROLLER
 * Full-width Hero Slider, Dynamic Firestore Sync, Interactive Image Lightbox Viewer,
 * Animated Statistics Counter, Sticky Navigation, and Back-to-Top Controller.
 */

// Global state for Home Lightbox Viewer
const homeLightboxState = {
    images: [],
    currentIndex: 0,
    zoomScale: 1
};

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initHeroSlider();
    initAnimatedStats();
    initHomeLightbox();
    initDynamicHomepageData();
    initScrollToTop();
    checkUserStatus();
});

/* ==========================================================================
   1. NAVIGATION & STICKY BEHAVIOR
   ========================================================================== */
function initNavigation() {
    const checkBox = document.getElementById('check');
    const navLinks = document.querySelectorAll('.nav-links a');
    const mainNav = document.getElementById('main-nav');

    // Close mobile drawer upon clicking any nav link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (checkBox) checkBox.checked = false;
        });
    });

    // Sticky navbar with blur & border
    if (mainNav) {
        const handleScroll = () => {
            if (window.scrollY > 40) {
                mainNav.classList.add('scrolled');
            } else {
                mainNav.classList.remove('scrolled');
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
    }
}

/* ==========================================================================
   2. USER STATUS CHECK
   ========================================================================== */
function checkUserStatus() {
    const status = localStorage.getItem('userStatus');
    if (status === 'joined') {
        const joinButtons = document.querySelectorAll('.btn-signup');
        joinButtons.forEach(button => {
            button.style.setProperty('display', 'none', 'important');
        });
    }
}

/* ==========================================================================
   3. CINEMATIC HERO IMAGE SLIDER
   ========================================================================== */
function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.slider-dot');
    const prevBtn = document.getElementById('sliderPrevBtn');
    const nextBtn = document.getElementById('sliderNextBtn');
    const sliderContainer = document.getElementById('home');

    if (!slides.length) return;

    let currentSlide = 0;
    let slideInterval = null;
    const intervalDuration = 5500; // 5.5 seconds per slide

    function showSlide(index) {
        if (index < 0) {
            currentSlide = slides.length - 1;
        } else if (index >= slides.length) {
            currentSlide = 0;
        } else {
            currentSlide = index;
        }

        slides.forEach((slide, i) => {
            if (i === currentSlide) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });

        dots.forEach((dot, i) => {
            if (i === currentSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });
    }

    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    function prevSlide() {
        showSlide(currentSlide - 1);
    }

    function startAutoSlide() {
        stopAutoSlide();
        slideInterval = setInterval(nextSlide, intervalDuration);
    }

    function stopAutoSlide() {
        if (slideInterval) {
            clearInterval(slideInterval);
            slideInterval = null;
        }
    }

    // Attach button listeners
    if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            nextSlide();
            startAutoSlide();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            prevSlide();
            startAutoSlide();
        });
    }

    // Attach dot listeners
    dots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            showSlide(i);
            startAutoSlide();
        });
    });

    // Pause on hover
    if (sliderContainer) {
        sliderContainer.addEventListener('mouseenter', stopAutoSlide);
        sliderContainer.addEventListener('mouseleave', startAutoSlide);
    }

    // Keyboard navigation (slider when top of page)
    window.addEventListener('keydown', (e) => {
        if (document.getElementById('homeLightboxModal')?.classList.contains('active')) return;
        if (window.scrollY < 400) {
            if (e.key === 'ArrowLeft') {
                prevSlide();
                startAutoSlide();
            } else if (e.key === 'ArrowRight') {
                nextSlide();
                startAutoSlide();
            }
        }
    });

    // Initialize auto play
    startAutoSlide();
}

/* ==========================================================================
   4. ANIMATED STATISTICS COUNTERS
   ========================================================================== */
function initAnimatedStats() {
    const statElements = document.querySelectorAll('.stat-number');
    if (!statElements.length) return;

    let animated = false;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                statElements.forEach(el => {
                    const target = parseInt(el.getAttribute('data-target') || el.innerText, 10);
                    const suffix = el.getAttribute('data-suffix') || '';
                    animateCounter(el, target, suffix, 1800);
                });
            }
        });
    }, { threshold: 0.2 });

    const statsSection = document.getElementById('stats-section');
    if (statsSection) observer.observe(statsSection);
}

function animateCounter(element, target, suffix, duration) {
    if (isNaN(target)) return;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Smooth ease-out quad
        const easeProgress = progress * (2 - progress);
        const currentVal = Math.floor(easeProgress * target);

        element.innerText = currentVal + suffix;

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.innerText = target + suffix;
        }
    }

    requestAnimationFrame(update);
}

/* ==========================================================================
   5. FULL-SCREEN IMAGE LIGHTBOX VIEWER
   ========================================================================== */
function initHomeLightbox() {
    const modal = document.getElementById('homeLightboxModal');
    const modalImg = document.getElementById('homeLightboxImg');
    const counterEl = document.getElementById('homeLightboxCounter');
    const closeBtn = document.getElementById('homeLightboxClose');
    const prevBtn = document.getElementById('homeLightboxPrev');
    const nextBtn = document.getElementById('homeLightboxNext');
    const zoomInBtn = document.getElementById('homeLightboxZoomIn');
    const zoomOutBtn = document.getElementById('homeLightboxZoomOut');

    if (!modal || !modalImg) return;

    // Collect all lightbox images on page
    collectLightboxImages();

    // Attach click listeners to gallery thumbnails
    bindGalleryThumbnails();

    // Attach click listener to featured achievement
    const achThumb = document.getElementById('homeAchThumbTrigger');
    if (achThumb) {
        achThumb.addEventListener('click', () => {
            const img = document.getElementById('homeFeaturedAchImg');
            const src = img ? img.src : '';
            const title = document.getElementById('homeFeaturedAchTitle')?.innerText || 'Featured Achievement';
            if (src) {
                // Ensure achievement image is in state array
                let index = homeLightboxState.images.findIndex(item => item.src === src);
                if (index === -1) {
                    homeLightboxState.images.unshift({ src, title });
                    index = 0;
                }
                openLightbox(index);
            }
        });
    }

    function openLightbox(index) {
        if (!homeLightboxState.images.length) collectLightboxImages();
        if (index < 0) index = homeLightboxState.images.length - 1;
        if (index >= homeLightboxState.images.length) index = 0;

        homeLightboxState.currentIndex = index;
        homeLightboxState.zoomScale = 1;

        const currentItem = homeLightboxState.images[index];
        modalImg.style.transform = `scale(1)`;
        modalImg.src = currentItem.src;
        modalImg.alt = currentItem.title || 'Full Screen View';

        if (counterEl) {
            counterEl.innerText = `${index + 1} / ${homeLightboxState.images.length}`;
        }

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        homeLightboxState.zoomScale = 1;
        modalImg.style.transform = `scale(1)`;
    }

    function showNextImage() {
        openLightbox(homeLightboxState.currentIndex + 1);
    }

    function showPrevImage() {
        openLightbox(homeLightboxState.currentIndex - 1);
    }

    function zoomIn() {
        if (homeLightboxState.zoomScale < 2.5) {
            homeLightboxState.zoomScale += 0.25;
            modalImg.style.transform = `scale(${homeLightboxState.zoomScale})`;
        }
    }

    function zoomOut() {
        if (homeLightboxState.zoomScale > 0.75) {
            homeLightboxState.zoomScale -= 0.25;
            modalImg.style.transform = `scale(${homeLightboxState.zoomScale})`;
        }
    }

    // Lightbox Controls Events
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); showNextImage(); });
    if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); showPrevImage(); });
    if (zoomInBtn) zoomInBtn.addEventListener('click', (e) => { e.stopPropagation(); zoomIn(); });
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', (e) => { e.stopPropagation(); zoomOut(); });

    // Close on overlay click outside image
    modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.classList.contains('lightbox-dialog')) {
            closeLightbox();
        }
    });

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowRight') showNextImage();
        else if (e.key === 'ArrowLeft') showPrevImage();
        else if (e.key === '+' || e.key === '=') zoomIn();
        else if (e.key === '-') zoomOut();
    });

    // Touch gesture support (swipe left/right)
    let touchStartX = 0;
    let touchStartY = 0;
    modal.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }
    }, { passive: true });

    modal.addEventListener('touchend', (e) => {
        if (e.changedTouches.length === 1) {
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            const diffX = touchEndX - touchStartX;
            const diffY = touchEndY - touchStartY;

            // Horizontal swipe with minimal vertical movement
            if (Math.abs(diffX) > 45 && Math.abs(diffY) < 60) {
                if (diffX < 0) showNextImage();
                else showPrevImage();
            }
        }
    }, { passive: true });

    // Expose open helper for dynamic elements
    window.openHomeLightbox = openLightbox;
}

function collectLightboxImages() {
    homeLightboxState.images = [];
    const items = document.querySelectorAll('.gallery-preview-item');
    items.forEach((item) => {
        const full = item.getAttribute('data-full') || item.querySelector('img')?.src;
        const title = item.getAttribute('title') || item.querySelector('img')?.alt || 'QASWA Gallery Photo';
        if (full) {
            homeLightboxState.images.push({ src: full, title });
        }
    });

    // Also include featured achievement
    const achImg = document.getElementById('homeFeaturedAchImg');
    if (achImg && achImg.src) {
        homeLightboxState.images.push({
            src: achImg.src,
            title: document.getElementById('homeFeaturedAchTitle')?.innerText || 'Latest Achievement'
        });
    }
}

function bindGalleryThumbnails() {
    const items = document.querySelectorAll('.gallery-preview-item');
    items.forEach((item, index) => {
        item.style.cursor = 'pointer';
        item.onclick = (e) => {
            e.preventDefault();
            collectLightboxImages();
            if (window.openHomeLightbox) {
                window.openHomeLightbox(index);
            }
        };
    });
}

/* ==========================================================================
   6. DYNAMIC HOMEPAGE DATA FROM FIRESTORE
   ========================================================================== */
function initDynamicHomepageData() {
    if (!window.qaswaDB) return;

    // A. Update Live Statistics Targets from Firestore
    try {
        window.qaswaDB.collection('members').onSnapshot(snap => {
            const count = snap.size || 26;
            const el = document.getElementById('home-stat-members');
            if (el) {
                el.setAttribute('data-target', count);
                el.innerText = count;
            }
        }, () => {});

        window.qaswaDB.collection('committee').onSnapshot(snap => {
            const count = snap.size || 4;
            const el = document.getElementById('home-stat-committee');
            if (el) {
                el.setAttribute('data-target', count);
                el.innerText = count;
            }
        }, () => {});

        window.qaswaDB.collection('coordinators').onSnapshot(snap => {
            const count = snap.size || 8;
            const el = document.getElementById('home-stat-coordinators');
            if (el) {
                el.setAttribute('data-target', count);
                el.innerText = count;
            }
        }, () => {});

        window.qaswaDB.collection('achievements').onSnapshot(snap => {
            const count = snap.size ? (snap.size >= 15 ? snap.size + '+' : snap.size) : '15+';
            const el = document.getElementById('home-stat-achievements');
            if (el) {
                const numeric = parseInt(count, 10) || 15;
                el.setAttribute('data-target', numeric);
                el.setAttribute('data-suffix', '+');
                el.innerText = count.toString().includes('+') ? count : count + '+';
            }
        }, () => {});

        window.qaswaDB.collection('events').onSnapshot(snap => {
            const count = snap.size ? (snap.size >= 20 ? snap.size + '+' : snap.size) : '20+';
            const el = document.getElementById('home-stat-events');
            if (el) {
                const numeric = parseInt(count, 10) || 20;
                el.setAttribute('data-target', numeric);
                el.setAttribute('data-suffix', '+');
                el.innerText = count.toString().includes('+') ? count : count + '+';
            }
        }, () => {});

        window.qaswaDB.collection('gallery').onSnapshot(snap => {
            const count = snap.size > 20 ? snap.size + '+' : '1000+';
            const el = document.getElementById('home-stat-gallery');
            if (el) {
                const numeric = parseInt(count, 10) || 1000;
                el.setAttribute('data-target', numeric);
                el.setAttribute('data-suffix', '+');
                el.innerText = count.toString().includes('+') ? count : count + '+';
            }
        }, () => {});
    } catch (e) {
        console.warn('Live stats sync notice:', e);
    }

    // B. Committee & Coordinators Preview Hydration (if populated in Firestore)
    try {
        window.qaswaDB.collection('committee')
            .onSnapshot(snapshot => {
                if (snapshot.empty) return;
                const grid = document.getElementById('home-leadership-grid');
                if (!grid) return;
                
                const loadedMembers = [];
                snapshot.forEach(doc => {
                    const m = doc.data();
                    const roleLower = (m.role || '').toLowerCase();
                    // User directive: Never include Magazine Editor
                    if (roleLower.includes('magazine')) return;

                    let rank = 99;
                    if (roleLower.includes('president') && !roleLower.includes('vice')) rank = 1;
                    else if (roleLower.includes('secretary') && !roleLower.includes('joint')) rank = 2;
                    else if (roleLower.includes('treasurer')) rank = 3;
                    else if (roleLower.includes('vice president')) rank = 4;
                    else if (roleLower.includes('joint')) rank = 5;

                    loadedMembers.push({ ...m, rank: m.order || rank });
                });

                if (loadedMembers.length === 0) return;
                loadedMembers.sort((a, b) => a.rank - b.rank);

                let cardsHtml = '';
                loadedMembers.slice(0, 5).forEach(m => {
                    cardsHtml += `
                        <div class="profile-preview-card">
                            <div class="profile-img-wrap">
                                <img src="${m.image || '519.JPG'}" alt="${window.sanitizeHTML(m.name || 'Member')}" loading="lazy">
                            </div>
                            <div class="profile-card-name">${window.sanitizeHTML(m.name || 'Member')}</div>
                            <div><span class="profile-role-pill">${window.sanitizeHTML(m.role || 'Executive')}</span></div>
                        </div>
                    `;
                });

                // Always append the View All card
                cardsHtml += `
                    <a href="committee.html" class="profile-view-all-card">
                        <i class="fas fa-users view-all-icon"></i>
                        <span>View All <i class="fas fa-arrow-right"></i></span>
                    </a>
                `;
                grid.innerHTML = cardsHtml;
            }, err => console.warn('Leadership preview fallback:', err.message));
    } catch (err) {
        console.warn('Leadership preview sync:', err);
    }

    // C. Latest Notices / Announcements (Left Column)
    try {
        const noticesCol = window.qaswaDB.collection('announcements') || window.qaswaDB.collection('notices');
        noticesCol.orderBy('timestamp', 'desc').limit(4).onSnapshot(snapshot => {
            const listEl = document.getElementById('home-notices-list');
            if (listEl && !snapshot.empty) {
                listEl.innerHTML = '';
                snapshot.forEach(doc => {
                    const n = doc.data();
                    let dateStr = 'Recent';
                    if (n.timestamp && n.timestamp.toDate) {
                        dateStr = n.timestamp.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    } else if (n.date) {
                        dateStr = new Date(n.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    }
                    const rowHtml = `
                        <div class="notice-row">
                            <span class="notice-title-text">${window.sanitizeHTML(n.title || 'Union Notice')}</span>
                            <span class="notice-date-badge">${dateStr}</span>
                        </div>
                    `;
                    listEl.insertAdjacentHTML('beforeend', rowHtml);
                });
            }
        }, err => console.warn('Notices preview fallback:', err.message));
    } catch (err) {
        console.warn('Notices sync:', err);
    }

    // D. Latest Achievements (Right Column Featured Card)
    try {
        window.qaswaDB.collection('achievements')
            .orderBy('date', 'desc')
            .limit(1)
            .onSnapshot(snapshot => {
                if (snapshot.empty) return;
                const ach = snapshot.docs[0].data();
                const imgEl = document.getElementById('homeFeaturedAchImg');
                const titleEl = document.getElementById('homeFeaturedAchTitle');
                const descEl = document.getElementById('homeFeaturedAchDesc');
                const dateEl = document.getElementById('homeFeaturedAchDate');

                if (imgEl && ach.image) imgEl.src = ach.image;
                if (titleEl && ach.title) titleEl.innerText = ach.title;
                if (descEl && ach.description) descEl.innerText = ach.description;
                if (dateEl && ach.date) {
                    const d = new Date(ach.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    dateEl.innerHTML = `<i class="far fa-calendar-alt"></i> ${d}`;
                }
                collectLightboxImages();
            }, err => console.warn('Achievements sync fallback:', err.message));
    } catch (err) {
        console.warn('Achievements sync:', err);
    }

    // E. Gallery Preview (6 Photos)
    try {
        window.qaswaDB.collection('gallery')
            .orderBy('timestamp', 'desc')
            .limit(6)
            .onSnapshot(snapshot => {
                const grid = document.getElementById('home-gallery-grid');
                if (grid && !snapshot.empty && snapshot.size >= 4) {
                    let itemsHtml = '';
                    snapshot.forEach(doc => {
                        const g = doc.data();
                        itemsHtml += `
                            <div class="gallery-preview-item" data-full="${g.image}" title="${window.sanitizeHTML(g.title || 'QASWA Memory')}">
                                <img src="${g.image}" alt="${window.sanitizeHTML(g.title || 'Gallery Photo')}" loading="lazy">
                                <div class="zoom-icon-overlay"><i class="fas fa-search-plus"></i></div>
                            </div>
                        `;
                    });
                    itemsHtml += `
                        <a href="gallery.html" class="gallery-view-btn-card">
                            <i class="fas fa-images"></i>
                            <span>View Gallery <i class="fas fa-arrow-right"></i></span>
                        </a>
                    `;
                    grid.innerHTML = itemsHtml;
                    collectLightboxImages();
                    bindGalleryThumbnails();
                }
            }, err => console.warn('Gallery preview fallback:', err.message));
    } catch (err) {
        console.warn('Gallery sync:', err);
    }
}

/* ==========================================================================
   7. SCROLL TO TOP CONTROLLER
   ========================================================================== */
function initScrollToTop() {
    const scrollBtn = document.getElementById('backToTopBtn');
    if (!scrollBtn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 350) {
            scrollBtn.classList.add('visible');
        } else {
            scrollBtn.classList.remove('visible');
        }
    }, { passive: true });

    scrollBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ==========================================================================
   8. SECURITY HELPER: HTML SANITIZATION
   ========================================================================== */
window.sanitizeHTML = function(str) {
    if (typeof str !== 'string') return '';
    const temp = document.createElement('div');
    temp.textContent = str;
    return temp.innerHTML;
};
