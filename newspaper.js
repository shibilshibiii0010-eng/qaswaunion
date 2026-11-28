/**
 * QASWA – PANGTHI Newspaper Frontend Controller
 * Strictly renders published issues only.
 * Full PDF reading experience with interactive modal.
 */

const STATIC_FALLBACK_NEWSPAPER = [
    {
        id: 'inaugural-01',
        title: "PANGTHI – Voices of Union (Inaugural Campus Edition)",
        edition: "Volume 01 • Issue 01",
        date: "2026-02-15",
        description: "Official inaugural edition of the PANGTHI student newspaper covering class union academic milestones, student writings, cultural dialogues, and campus milestones at SFADC Odamala.",
        coverUrl: "https://i.ibb.co/RpStb2cD/HERALD.jpg",
        pdfUrl: "https://i.ibb.co/RpStb2cD/HERALD.jpg",
        status: "published"
    }
];

let allPublishedIssues = [];
let filteredArchiveIssues = [];
let currentSearchQuery = '';

document.addEventListener('DOMContentLoaded', () => {
    initNewspaperData();
    initSearchListener();
    initReaderModalListeners();
});

/* --- 1. FIRESTORE SYNC (STRICTLY PUBLISHED ONLY) --- */
function initNewspaperData() {
    if (window.qaswaDB) {
        window.qaswaDB.collection('pangthi_newspaper')
            .orderBy('date', 'desc')
            .onSnapshot(snap => {
                if (!snap.empty) {
                    const loaded = [];
                    snap.forEach(doc => {
                        const data = doc.data();
                        // STRICT RULE: Only published issues appear on the public website
                        if ((data.status || 'published') === 'published') {
                            loaded.push({ id: doc.id, ...data });
                        }
                    });

                    if (loaded.length > 0) {
                        allPublishedIssues = loaded;
                    } else {
                        allPublishedIssues = [...STATIC_FALLBACK_NEWSPAPER];
                    }
                } else {
                    allPublishedIssues = [...STATIC_FALLBACK_NEWSPAPER];
                }
                renderNewspaperPage();
            }, err => {
                console.warn('Firestore newspaper fallback:', err.message);
                allPublishedIssues = [...STATIC_FALLBACK_NEWSPAPER];
                renderNewspaperPage();
            });
    } else {
        allPublishedIssues = [...STATIC_FALLBACK_NEWSPAPER];
        renderNewspaperPage();
    }
}

/* --- 2. RENDER HERO SHOWCASE & ARCHIVE GRID --- */
function renderNewspaperPage() {
    if (allPublishedIssues.length === 0) return;

    // Latest issue is the first one in the date-descending list
    const latestIssue = allPublishedIssues[0];
    renderLatestIssue(latestIssue);

    // Archive issues
    filteredArchiveIssues = allPublishedIssues;
    renderArchiveGrid();
}

function renderLatestIssue(issue) {
    const coverWrap = document.getElementById('featured-cover-container');
    const detailsWrap = document.getElementById('featured-details-container');
    if (!coverWrap || !detailsWrap) return;

    const coverImg = issue.coverUrl || 'https://i.ibb.co/RpStb2cD/HERALD.jpg';
    const pdfUrl = issue.pdfUrl || coverImg;

    coverWrap.innerHTML = `
        <div class="issue-cover-wrap" onclick="openReaderModal('${issue.id}')" title="Click to Read Issue Online">
            <span class="issue-cover-ribbon">LATEST EDITION</span>
            <img src="${coverImg}" alt="${window.sanitizeHTML(issue.title)}" class="issue-cover-img" onerror="this.src='sfadc_college_campus.jpg'">
            <div class="issue-cover-hover-btn">
                <i class="fas fa-book-open"></i>
                <span>Read Digital Paper</span>
            </div>
        </div>
    `;

    detailsWrap.innerHTML = `
        <div class="issue-edition-badge-row">
            <span class="issue-edition-pill">${window.sanitizeHTML(issue.edition || 'Current Edition')}</span>
            <span class="issue-date-pill"><i class="far fa-calendar-alt"></i> ${formatNewspaperDate(issue.date)}</span>
        </div>

        <h2 class="featured-issue-title">${window.sanitizeHTML(issue.title)}</h2>

        <p class="featured-issue-desc">
            ${window.sanitizeHTML(issue.description || 'Exclusive student publication curated by the QASWA Class Union press desk.')}
        </p>

        <div class="featured-issue-actions">
            <button type="button" class="btn-read-issue" onclick="openReaderModal('${issue.id}')">
                <i class="fas fa-book-open"></i>
                <span>Read Digital Edition</span>
            </button>

            <a href="${(issue.coverUrl || (issue.pdfUrl && !issue.pdfUrl.includes('helloworld.pdf') ? issue.pdfUrl : 'sfadc_college_campus.jpg'))}" target="_blank" download="PANGTHI_Edition_${issue.edition || 'Latest'}" class="btn-download-issue" title="Download Authentic Newspaper Issue">
                <i class="fas fa-file-download"></i>
                <span>Download Paper</span>
            </a>

            <a href="gallery.html?folder=pangthi" class="btn-view-gallery-folder" title="View PANGTHI Photographic Archives">
                <i class="fas fa-folder-open"></i>
                <span>PANGTHI Photo Vault</span>
            </a>
        </div>
    `;
}

function renderArchiveGrid() {
    const grid = document.getElementById('archive-grid-container');
    const emptyState = document.getElementById('archive-empty-state');
    if (!grid) return;

    // Filter by search query
    const results = filteredArchiveIssues.filter(issue => {
        if (!currentSearchQuery) return true;
        return (issue.title && issue.title.toLowerCase().includes(currentSearchQuery)) ||
               (issue.edition && issue.edition.toLowerCase().includes(currentSearchQuery)) ||
               (issue.description && issue.description.toLowerCase().includes(currentSearchQuery));
    });

    if (results.length === 0) {
        grid.innerHTML = '';
        if (emptyState) emptyState.style.display = 'block';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';

    let html = '';
    results.forEach(issue => {
        const coverImg = issue.coverUrl || 'https://i.ibb.co/RpStb2cD/HERALD.jpg';

        html += `
            <div class="archive-issue-card">
                <div class="archive-card-thumb-wrap" onclick="openReaderModal('${issue.id}')" style="cursor:pointer;">
                    <span class="archive-card-edition-badge">${window.sanitizeHTML(issue.edition || 'Edition')}</span>
                    <img src="${coverImg}" alt="${window.sanitizeHTML(issue.title)}" class="archive-card-thumb-img" loading="lazy" onerror="this.src='sfadc_college_campus.jpg'">
                </div>
                <div class="archive-card-body">
                    <div class="archive-card-date"><i class="far fa-calendar-alt"></i> ${formatNewspaperDate(issue.date)}</div>
                    <h3 class="archive-card-title">${window.sanitizeHTML(issue.title)}</h3>
                    <p class="archive-card-desc">${window.sanitizeHTML((issue.description || '').substring(0, 110))}${issue.description && issue.description.length > 110 ? '...' : ''}</p>
                    <div class="archive-card-footer">
                        <button class="archive-btn-read" onclick="openReaderModal('${issue.id}')">
                            <i class="fas fa-book-open"></i> Read
                        </button>
                        <a href="${issue.coverUrl || (issue.pdfUrl && !issue.pdfUrl.includes('helloworld.pdf') ? issue.pdfUrl : 'sfadc_college_campus.jpg')}" target="_blank" download="PANGTHI_Edition_${issue.edition || 'Issue'}" class="archive-btn-download" title="Download Authentic Newspaper Issue">
                            <i class="fas fa-download"></i> Paper
                        </a>
                    </div>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;
}

/* --- 3. SEARCH & FILTERS --- */
function initSearchListener() {
    const searchInput = document.getElementById('archive-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearchQuery = e.target.value.toLowerCase().trim();
            renderArchiveGrid();
        });
    }
}

/* --- 4. INTERACTIVE DIGITAL BROADSHEET READER --- */
let readerZoom = 1.0;
let readerPanX = 0;
let readerPanY = 0;
let isDraggingReader = false;
let dragStartX = 0;
let dragStartY = 0;

function initReaderModalListeners() {
    const modal = document.getElementById('newspaperReaderModal');
    const viewport = document.getElementById('reader-viewport');
    if (!modal) return;

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeReaderModal();
        }
    });

    window.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('active')) return;
        if (e.key === 'Escape') {
            closeReaderModal();
        } else if (e.key === '+' || e.key === '=') {
            zoomReader(0.25);
        } else if (e.key === '-' || e.key === '_') {
            zoomReader(-0.25);
        } else if (e.key === '0') {
            resetReaderZoom();
        }
    });

    // Viewport Drag to Pan and Wheel to Zoom
    if (viewport) {
        viewport.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return; // Left click only
            isDraggingReader = true;
            dragStartX = e.clientX - readerPanX;
            dragStartY = e.clientY - readerPanY;
            viewport.classList.add('grabbing');
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDraggingReader) return;
            readerPanX = e.clientX - dragStartX;
            readerPanY = e.clientY - dragStartY;
            applyReaderTransform();
        });

        window.addEventListener('mouseup', () => {
            if (isDraggingReader) {
                isDraggingReader = false;
                if (viewport) viewport.classList.remove('grabbing');
            }
        });

        viewport.addEventListener('mouseleave', () => {
            if (isDraggingReader) {
                isDraggingReader = false;
                viewport.classList.remove('grabbing');
            }
        });

        // Mouse wheel zoom
        viewport.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.2 : -0.2;
            zoomReader(delta);
        }, { passive: false });

        // Touch support for mobile devices
        viewport.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                isDraggingReader = true;
                dragStartX = e.touches[0].clientX - readerPanX;
                dragStartY = e.touches[0].clientY - readerPanY;
            }
        }, { passive: true });

        viewport.addEventListener('touchmove', (e) => {
            if (!isDraggingReader || e.touches.length !== 1) return;
            readerPanX = e.touches[0].clientX - dragStartX;
            readerPanY = e.touches[0].clientY - dragStartY;
            applyReaderTransform();
        }, { passive: true });

        viewport.addEventListener('touchend', () => {
            isDraggingReader = false;
        });
    }
}

window.zoomReader = function(delta) {
    const newZoom = Math.min(Math.max(readerZoom + delta, 0.6), 3.0);
    readerZoom = Math.round(newZoom * 100) / 100;
    applyReaderTransform();
};

window.resetReaderZoom = function() {
    readerZoom = 1.0;
    readerPanX = 0;
    readerPanY = 0;
    applyReaderTransform();
};

function applyReaderTransform() {
    const canvas = document.getElementById('reader-canvas-wrapper');
    const levelEl = document.getElementById('reader-zoom-level');
    if (levelEl) levelEl.innerText = `${Math.round(readerZoom * 100)}%`;
    if (canvas) {
        canvas.style.transform = `translate(${readerPanX}px, ${readerPanY}px) scale(${readerZoom})`;
    }
}

window.openReaderModal = function(id) {
    const issue = allPublishedIssues.find(i => i.id === id);
    if (!issue) return;

    const modal = document.getElementById('newspaperReaderModal');
    const titleEl = document.getElementById('reader-issue-title');
    const subtitleEl = document.getElementById('reader-issue-subtitle');
    const imgEl = document.getElementById('reader-newspaper-img');
    const directBtn = document.getElementById('reader-direct-download');

    // Select authentic high-resolution broadsheet cover image (never use helloworld.pdf!)
    let targetSource = issue.coverUrl || '';
    if (!targetSource && issue.pdfUrl && !issue.pdfUrl.includes('helloworld.pdf')) {
        targetSource = issue.pdfUrl;
    }
    if (!targetSource) {
        targetSource = 'sfadc_college_campus.jpg';
    }

    if (titleEl) {
        titleEl.innerText = `${issue.title} • Edition ${issue.edition || ''}`;
    }
    if (subtitleEl) {
        subtitleEl.innerText = `Published: ${formatNewspaperDate(issue.date)} • Official PANGTHI Class Archive`;
    }
    if (imgEl) {
        imgEl.src = targetSource;
        imgEl.alt = `${issue.title} Edition ${issue.edition || ''}`;
    }
    if (directBtn) {
        directBtn.href = targetSource;
        directBtn.download = `PANGTHI_Edition_${issue.edition || 'Paper'}.webp`;
    }

    // Reset zoom and pan position whenever opening an issue
    resetReaderZoom();

    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
};

window.closeReaderModal = function() {
    const modal = document.getElementById('newspaperReaderModal');
    const imgEl = document.getElementById('reader-newspaper-img');
    if (imgEl) imgEl.src = '';
    resetReaderZoom();
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
};

function formatNewspaperDate(d) {
    if (!d) return '2026';
    try {
        const dt = new Date(d);
        if (isNaN(dt.getTime())) return d;
        return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch(e) {
        return d;
    }
}
