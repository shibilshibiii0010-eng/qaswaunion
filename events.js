/**
 * QASWA Events & Calendar Controller
 * Real-time synchronization with Firestore 'events' collection,
 * upcoming vs. past tabs, category filtering, search, and detail modal.
 */

const BASELINE_EVENTS = [
    {
        id: 'ev_1',
        title: 'QASWA Grand Union Inauguration & Cultural Meet',
        description: 'The premier collegiate assembly of QASWA bringing together all 27 batches, distinguished faculty, and student union leadership for the 2026-2027 tenure.',
        venue: 'Main College Auditorium, Block A',
        date: '2026-12-15T10:00:00Z',
        category: 'cultural',
        status: 'upcoming',
        featured: true,
        image: 'https://i.ibb.co/HwJ3BxM/QASWA.png'
    },
    {
        id: 'ev_2',
        title: 'TechFusion: Advanced AI & Digital Architecture Colloquium',
        description: 'Interactive technology workshop for union members covering full-stack systems, agentic workflows, and career acceleration.',
        venue: 'Union Seminar Hall B',
        date: '2026-11-28T14:30:00Z',
        category: 'academic',
        status: 'upcoming',
        featured: true,
        image: 'https://i.ibb.co/BV8npvgy/Work-8.png'
    },
    {
        id: 'ev_3',
        title: 'QASWA Premier Sports League & Athletics Fest',
        description: 'Annual inter-squad championship featuring football, badminton, sprint relays, and mind sports.',
        venue: 'Campus Sports Complex',
        date: '2026-12-22T09:00:00Z',
        category: 'sports',
        status: 'upcoming',
        featured: false,
        image: 'https://i.ibb.co/2Y8pf7KF/work-7.png'
    },
    {
        id: 'ev_4',
        title: 'Annual Class Expedition & Nature Trail: Vagamon',
        description: 'Official union outdoor excursion fostering cohesion, brotherhood, and environmental stewardship across the scenic heights of Vagamon.',
        venue: 'Vagamon Highlands, Kerala',
        date: '2026-01-05T08:00:00Z',
        category: 'picnic',
        status: 'completed',
        featured: false,
        image: 'https://i.ibb.co/6cZ46S1g/VAGAMON.jpg'
    }
];

let allEventsList = [...BASELINE_EVENTS];
let filteredEventsList = [...BASELINE_EVENTS];
let activeEventTab = 'all'; // Default 'all' for clean public display of all scheduled events
let activeEventCategory = 'all';
let eventSearchQuery = '';

document.addEventListener('DOMContentLoaded', () => {
    initEventsData();
    initEventsControls();
});

/* --- 1. INITIALIZE FIRESTORE EVENTS --- */
function initEventsData() {
    const grid = document.getElementById('events-page-grid');
    if (!grid) return;

    if (window.qaswaDB) {
        window.qaswaDB.collection('events')
            .orderBy('date', 'desc')
            .onSnapshot(snap => {
                if (!snap.empty) {
                    allEventsList = [];
                    snap.forEach(doc => {
                        const d = doc.data();
                        const isUpcoming = new Date(d.date).getTime() > Date.now();
                        allEventsList.push({
                            id: doc.id,
                            title: d.title || 'Union Event',
                            description: d.description || '',
                            venue: d.venue || 'Campus',
                            date: d.date || '2026',
                            category: (d.category || 'cultural').toLowerCase(),
                            status: isUpcoming ? 'upcoming' : 'completed',
                            featured: d.featured || false,
                            image: d.image || 'https://i.ibb.co/HwJ3BxM/QASWA.png'
                        });
                    });
                } else {
                    allEventsList = [...BASELINE_EVENTS];
                }
                applyEventFilters();
            }, err => {
                console.warn('Firestore events fallback:', err.message);
                allEventsList = [...BASELINE_EVENTS];
                applyEventFilters();
            });
    } else {
        allEventsList = [...BASELINE_EVENTS];
        applyEventFilters();
    }
}

/* --- 2. CONTROLS --- */
function initEventsControls() {
    const searchInput = document.getElementById('event-search-input');
    if (searchInput) {
        // Support URL parameter query
        const urlParams = new URLSearchParams(window.location.search);
        const qParam = urlParams.get('q');
        if (qParam) {
            searchInput.value = qParam;
            eventSearchQuery = qParam.toLowerCase().trim();
            activeEventTab = 'all'; // show matches across both upcoming and past
            const allTabBtn = document.querySelector('.event-tab-btn[data-tab="all"]');
            if (allTabBtn) {
                document.querySelectorAll('.event-tab-btn').forEach(b => b.classList.remove('active'));
                allTabBtn.classList.add('active');
            }
            applyEventFilters();
        }

        searchInput.addEventListener('input', (e) => {
            eventSearchQuery = e.target.value.toLowerCase().trim();
            applyEventFilters();
        });
    }

    const tabButtons = document.querySelectorAll('.event-tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            tabButtons.forEach(b => b.classList.remove('active'));
            const targetBtn = e.currentTarget;
            targetBtn.classList.add('active');
            activeEventTab = targetBtn.getAttribute('data-tab') || 'upcoming';
            applyEventFilters();
        });
    });

    const catButtons = document.querySelectorAll('.event-cat-btn');
    catButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            catButtons.forEach(b => b.classList.remove('active'));
            const targetBtn = e.currentTarget;
            targetBtn.classList.add('active');
            activeEventCategory = targetBtn.getAttribute('data-cat') || 'all';
            applyEventFilters();
        });
    });
}

function applyEventFilters() {
    filteredEventsList = allEventsList.filter(ev => {
        let matchesTab = true;
        if (activeEventTab === 'upcoming') {
            matchesTab = ev.status === 'upcoming';
        } else if (activeEventTab === 'past') {
            matchesTab = ev.status === 'completed';
        }

        const matchesCategory = activeEventCategory === 'all' || 
            ev.category === activeEventCategory;

        const matchesSearch = !eventSearchQuery ||
            ev.title.toLowerCase().includes(eventSearchQuery) ||
            ev.venue.toLowerCase().includes(eventSearchQuery) ||
            ev.description.toLowerCase().includes(eventSearchQuery);

        return matchesTab && matchesCategory && matchesSearch;
    });

    // Public display order: upcoming events first (chronological), then completed events (reverse chronological)
    filteredEventsList.sort((a, b) => {
        if (a.status === 'upcoming' && b.status !== 'upcoming') return -1;
        if (a.status !== 'upcoming' && b.status === 'upcoming') return 1;
        if (a.status === 'upcoming') {
            return new Date(a.date) - new Date(b.date);
        }
        return new Date(b.date) - new Date(a.date);
    });

    renderEventsGrid();
}

/* --- 3. RENDER GRID --- */
function renderEventsGrid() {
    const grid = document.getElementById('events-page-grid');
    if (!grid) return;

    if (filteredEventsList.length === 0) {
        grid.innerHTML = `
            <div class="gallery-empty-state">
                <i class="fas fa-calendar-times"></i>
                <h3>No Events Found</h3>
                <p>No ${activeEventTab} events currently scheduled under this category.</p>
            </div>
        `;
        return;
    }

    let html = '';
    filteredEventsList.forEach(ev => {
        const dateObj = new Date(ev.date);
        const day = isNaN(dateObj.getDate()) ? '15' : String(dateObj.getDate()).padStart(2, '0');
        const month = isNaN(dateObj.getMonth()) ? 'DEC' : dateObj.toLocaleString('en-US', { month: 'short' }).toUpperCase();
        const year = isNaN(dateObj.getFullYear()) ? '2026' : dateObj.getFullYear();
        const isUpcoming = ev.status === 'upcoming';

        html += `
            <div class="event-card-item">
                <div class="event-card-poster">
                    <img src="${ev.image}" alt="${window.sanitizeHTML(ev.title)}" loading="lazy">
                    <div class="event-date-badge">
                        <div class="day">${day}</div>
                        <div class="month">${month}</div>
                    </div>
                </div>
                <div class="event-card-content">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                        <span class="badge-status ${isUpcoming ? 'published' : 'draft'}">${isUpcoming ? 'Upcoming' : 'Completed'}</span>
                        <span style="font-size:0.75rem; font-weight:700; color:var(--gold-600); text-transform:uppercase;">${ev.category}</span>
                    </div>
                    <h3>${window.sanitizeHTML(ev.title)}</h3>
                    <div class="event-venue-row">
                        <i class="fas fa-map-marker-alt"></i> <span>${window.sanitizeHTML(ev.venue)}</span>
                    </div>
                    <p style="color:var(--slate-600); font-size:0.9rem; line-height:1.55; margin-bottom:18px; flex:1;">
                        ${window.sanitizeHTML(ev.description)}
                    </p>
                    <div style="display:flex; justify-content:space-between; align-items:center; padding-top:14px; border-top:1px solid var(--slate-100); font-size:0.82rem; color:var(--slate-400);">
                        <span><i class="far fa-clock"></i> ${year}</span>
                        ${isUpcoming ? `<a href="feedback.html" class="btn-gold" style="font-size:0.75rem; padding:6px 14px;">RSVP / Inquire</a>` : `<a href="gallery.html" class="btn-secondary" style="font-size:0.75rem; padding:6px 14px;"><i class="fas fa-images"></i> Photos</a>`}
                    </div>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;
}
