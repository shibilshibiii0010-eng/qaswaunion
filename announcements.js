/**
 * QASWA Digital Notice Board & Circulars Controller
 * Real-time synchronization with Firestore 'announcements' and 'notices' collections,
 * priority filtering, pinned highlights, and live search.
 */

const BASELINE_NOTICES = [
    {
        id: 'not_1',
        title: 'Official Class Union Platform 2.0 Live',
        content: 'Welcome to the modernized institutional digital ecosystem of QASWA. Features dynamic member directory, high-res interactive gallery, and direct feedback.',
        priority: 'high',
        pinned: true,
        date: '2026-11-08',
        category: 'Governance'
    },
    {
        id: 'not_2',
        title: 'CIR-04/2026: Mid-Term Examination Schedule & Academic Resource Access',
        content: 'Complete semester examination schedule, syllabus guidelines, and study hall room allocations released by the academic committee.',
        priority: 'high',
        pinned: true,
        date: '2026-11-07',
        category: 'Academic'
    },
    {
        id: 'not_3',
        title: 'General Body Assembly & Semester Roadmap Conclave',
        content: 'The annual QASWA General Body will convene in Seminar Hall B. All 26 registered members are required to attend for portfolio reviews.',
        priority: 'high',
        pinned: false,
        date: '2026-11-05',
        category: 'Governance'
    },
    {
        id: 'not_4',
        title: 'CIR-03/2026: Union Welfare Fund & Annual Budget Allocation Charter',
        content: 'Transparency auditing document and welfare allocation plan available for class member review at the union secretariat.',
        priority: 'medium',
        pinned: false,
        date: '2026-10-28',
        category: 'Finance'
    },
    {
        id: 'not_5',
        title: 'Annual Membership Verification & ID Renewal Drive',
        content: 'Digital union identification credentials and semester portfolio records are now open for verification in the student union portal.',
        priority: 'medium',
        pinned: false,
        date: '2026-11-02',
        category: 'General'
    },
    {
        id: 'not_6',
        title: 'CIR-02/2026: Code of Conduct & Institutional Representation Policy',
        content: 'Standard guidelines governing student union representation, ethics, and member privileges.',
        priority: 'normal',
        pinned: false,
        date: '2026-10-10',
        category: 'Charter'
    }
];

let allNoticesList = [...BASELINE_NOTICES];
let filteredNoticesList = [...BASELINE_NOTICES];
let activeNoticePriority = 'all';
let noticeSearchQuery = '';

document.addEventListener('DOMContentLoaded', () => {
    initNoticesData();
    initNoticesControls();
});

/* --- 1. INITIALIZE FIRESTORE ANNOUNCEMENTS & NOTICES --- */
function initNoticesData() {
    const grid = document.getElementById('notice-board-grid');
    if (!grid) return;

    if (window.qaswaDB) {
        // Listen to announcements
        window.qaswaDB.collection('announcements')
            .orderBy('date', 'desc')
            .onSnapshot(snap => {
                const firestoreNotices = [];
                snap.forEach(doc => {
                    const d = doc.data();
                    firestoreNotices.push({
                        id: doc.id,
                        title: d.title || 'Official Bulletin',
                        content: d.content || '',
                        priority: (d.priority || 'normal').toLowerCase(),
                        pinned: d.pinned || false,
                        date: d.date || 'Recent',
                        category: d.priority === 'high' ? 'Urgent' : 'General'
                    });
                });

                // Also fetch notices
                window.qaswaDB.collection('notices').get().then(nSnap => {
                    nSnap.forEach(doc => {
                        const nd = doc.data();
                        firestoreNotices.push({
                            id: doc.id,
                            title: `${nd.number || 'CIR'}: ${nd.title || 'Notice'}`,
                            content: nd.description || 'Official circular issued by the executive council.',
                            priority: (nd.priority || 'normal').toLowerCase(),
                            pinned: false,
                            date: nd.date || 'Recent',
                            category: nd.category || 'Academic'
                        });
                    });

                    if (firestoreNotices.length > 0) {
                        allNoticesList = firestoreNotices;
                    } else {
                        allNoticesList = [...BASELINE_NOTICES];
                    }
                    applyNoticeFilters();
                }).catch(() => {
                    allNoticesList = firestoreNotices.length > 0 ? firestoreNotices : [...BASELINE_NOTICES];
                    applyNoticeFilters();
                });
            }, err => {
                console.warn('Firestore notice board fallback:', err.message);
                allNoticesList = [...BASELINE_NOTICES];
                applyNoticeFilters();
            });
    } else {
        allNoticesList = [...BASELINE_NOTICES];
        applyNoticeFilters();
    }
}

/* --- 2. CONTROLS --- */
function initNoticesControls() {
    const searchInput = document.getElementById('notice-search-input');
    if (searchInput) {
        // Support URL parameter query
        const urlParams = new URLSearchParams(window.location.search);
        const qParam = urlParams.get('q');
        if (qParam) {
            searchInput.value = qParam;
            noticeSearchQuery = qParam.toLowerCase().trim();
            applyNoticeFilters();
        }

        searchInput.addEventListener('input', (e) => {
            noticeSearchQuery = e.target.value.toLowerCase().trim();
            applyNoticeFilters();
        });
    }

    const priorityButtons = document.querySelectorAll('.notice-filter-btn');
    priorityButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            priorityButtons.forEach(b => b.classList.remove('active'));
            const targetBtn = e.currentTarget;
            targetBtn.classList.add('active');
            activeNoticePriority = targetBtn.getAttribute('data-priority') || 'all';
            applyNoticeFilters();
        });
    });
}

function applyNoticeFilters() {
    filteredNoticesList = allNoticesList.filter(n => {
        const priorityMatch = activeNoticePriority === 'all' || 
            (activeNoticePriority === 'pinned' && n.pinned) ||
            (activeNoticePriority === 'high' && (n.priority === 'high' || n.priority === 'urgent')) ||
            (activeNoticePriority === 'academic' && (n.category && n.category.toLowerCase().includes('academic')));

        const matchesSearch = !noticeSearchQuery ||
            n.title.toLowerCase().includes(noticeSearchQuery) ||
            n.content.toLowerCase().includes(noticeSearchQuery) ||
            (n.category && n.category.toLowerCase().includes(noticeSearchQuery));

        return priorityMatch && matchesSearch;
    });

    // Sort: Pinned first, then by date
    filteredNoticesList.sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return (b.date || '').localeCompare(a.date || '');
    });

    renderNoticeBoardGrid();
}

/* --- 3. RENDER GRID --- */
function renderNoticeBoardGrid() {
    const grid = document.getElementById('notice-board-grid');
    if (!grid) return;

    if (filteredNoticesList.length === 0) {
        grid.innerHTML = `
            <div class="gallery-empty-state" style="grid-column: 1 / -1;">
                <i class="fas fa-clipboard-check"></i>
                <h3>No Notices Found</h3>
                <p>No active bulletins matched your filter or search query "${window.sanitizeHTML(noticeSearchQuery)}".</p>
            </div>
        `;
        return;
    }

    let html = '';
    filteredNoticesList.forEach(n => {
        const isHigh = n.priority === 'high' || n.priority === 'urgent';
        const priorityBadgeClass = isHigh ? 'priority-high' : 'priority-medium';

        html += `
            <div class="notice-board-card ${n.pinned ? 'pinned' : ''}">
                ${n.pinned ? `<div class="notice-pinned-badge"><i class="fas fa-thumbtack"></i> Pinned</div>` : ''}
                <div class="notice-meta" style="margin-bottom: 10px;">
                    <span class="priority-tag ${priorityBadgeClass}">${isHigh ? 'Urgent / Priority' : (n.category || 'General')}</span>
                    <span><i class="far fa-calendar-alt"></i> ${window.sanitizeHTML(n.date)}</span>
                </div>
                <h3 style="font-size:1.25rem; font-weight:700; color:var(--navy-900); margin-bottom:10px; line-height:1.3;">
                    ${window.sanitizeHTML(n.title)}
                </h3>
                <p style="color:var(--slate-600); font-size:0.92rem; line-height:1.6; margin-bottom:20px; flex:1;">
                    ${window.sanitizeHTML(n.content)}
                </p>
                <div style="display:flex; justify-content:space-between; align-items:center; padding-top:14px; border-top:1px solid var(--slate-100); font-size:0.8rem; color:var(--slate-400);">
                    <span><i class="fas fa-shield-alt"></i> Executive Secretariat</span>
                    <a href="feedback.html" style="color:var(--gold-600); font-weight:600;"><i class="fas fa-reply"></i> Inquire</a>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;
}
