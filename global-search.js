/**
 * QASWA Universal Global Search Engine
 * Instant full-text search across 7 distinct entities:
 * Members, Committee, Coordinators, Achievements, Events, Announcements, Gallery.
 * Supports keyboard shortcut (Ctrl+K, Cmd+K, /), arrow navigation, and direct routing.
 */

class QaswaGlobalSearch {
    constructor() {
        this.isOpen = false;
        this.cache = {
            members: [
                { name: 'Nihal', roll: 'QAS-01', district: 'Malappuram', role: 'Member', image: '459.JPG' },
                { name: 'Ameen', roll: 'QAS-02', district: 'Malappuram', role: 'Member', image: '470.JPG' },
                { name: 'Anas', roll: 'QAS-03', district: 'Malappuram', role: 'Member', image: '480.JPG' },
                { name: 'Ziyad', roll: 'QAS-04', district: 'Malappuram', role: 'Vice President', image: '483.JPG' },
                { name: 'Adhil', roll: 'QAS-05', district: 'Malappuram', role: 'Executive', image: '484.JPG' },
                { name: 'Abdurahman', roll: 'QAS-06', district: 'Malappuram', role: 'Member', image: '486.JPG' },
                { name: 'Sawad', roll: 'QAS-07', district: 'Malappuram', role: 'Member', image: '487.JPG' },
                { name: 'Shibil', roll: 'QAS-08', district: 'Malappuram', role: 'Executive', image: '489.JPG' },
                { name: 'Sahad', roll: 'QAS-09', district: 'Palakkad', role: 'Executive', image: '490.JPG' },
                { name: 'Mikhdad', roll: 'QAS-10', district: 'Malappuram', role: 'Member', image: '492.JPG' },
                { name: 'Rinshad', roll: 'QAS-11', district: 'Palakkad', role: 'Executive', image: '495.JPG' },
                { name: 'Shayal', roll: 'QAS-12', district: 'Malappuram', role: 'Executive', image: '496.JPG' },
                { name: 'Aseem', roll: 'QAS-13', district: 'Malappuram', role: 'Treasurer', image: '497.JPG' },
                { name: 'Husni', roll: 'QAS-14', district: 'Palakkad', role: 'Member', image: '502.JPG' },
                { name: 'Mis\'ab', roll: 'QAS-15', district: 'Palakkad', role: 'Executive', image: '504.JPG' },
                { name: 'Rayyan', roll: 'QAS-16', district: 'Malappuram', role: 'Executive', image: '505.JPG' },
                { name: 'Hanan', roll: 'QAS-17', district: 'Malappuram', role: 'Member', image: '507.JPG' },
                { name: 'Sahal', roll: 'QAS-18', district: 'Palakkad', role: 'Member', image: '508.JPG' },
                { name: 'Hisham', roll: 'QAS-19', district: 'Malappuram', role: 'Member', image: '509.JPG' },
                { name: 'Ahadhal', roll: 'QAS-20', district: 'Palakkad', role: 'Executive', image: '511.JPG' },
                { name: 'Riswan', roll: 'QAS-21', district: 'Malappuram', role: 'Member', image: '513.JPG' },
                { name: 'Shibil', roll: 'QAS-22', district: 'Palakkad', role: 'Executive', image: '514.JPG' },
                { name: 'Musthafa', roll: 'QAS-23', district: 'Malappuram', role: 'Secretary', image: '515.JPG' },
                { name: 'Yahqoob', roll: 'QAS-24', district: 'Palakkad', role: 'Treasurer', image: '518.JPG' },
                { name: 'Riswan', roll: 'QAS-25', district: 'Malappuram', role: 'President', image: '519.JPG' },
                { name: 'Umarshan', roll: 'QAS-26', district: 'Malappuram', role: 'Member', image: '521.JPG' }
            ],
            committee: [
                { name: 'Riswan', role: 'President', tenure: '2026-2027', image: '519.JPG' },
                { name: 'Musthafa', role: 'Secretary', tenure: '2026-2027', image: '515.JPG' },
                { name: 'Ziyad', role: 'Vice President', tenure: '2026-2027', image: '483.JPG' },
                { name: 'Yahqoob', role: 'Treasurer', tenure: '2026-2027', image: '518.JPG' }
            ],
            coordinators: [
                { name: 'Adhil', role: 'Academic & Examination Coordinator', department: 'Academic Affairs', image: '484.JPG' },
                { name: 'Shayal', role: 'Arts & Cultural Coordinator', department: 'Fine Arts & Culture', image: '496.JPG' },
                { name: 'Rinshad', role: 'Sports & Athletics Coordinator', department: 'Sports Council', image: '495.JPG' },
                { name: 'Shibil', role: 'Media & Technology Coordinator', department: 'Digital Media & IT', image: '489.JPG' },
                { name: 'Husni', role: 'Student Welfare Coordinator', department: 'Member Welfare', image: '502.JPG' },
                { name: 'Mikhdad', role: 'Event Logistics Coordinator', department: 'Operations & Logistics', image: '492.JPG' },
                { name: 'Hanan', role: 'Public Relations Coordinator', department: 'Outreach & PR', image: '507.JPG' },
                { name: 'Sahal', role: 'Documentation & Archives Coordinator', department: 'Secretariat Records', image: '508.JPG' }
            ],
            achievements: [
                { title: 'University Inter-Collegiate Arts Fest Overall Runners-Up', award: 'Overall Runners-Up Trophy', studentOrTeam: 'QASWA Cultural Delegation', category: 'Arts and Cultural Achievements', date: '2026', image: 'https://i.ibb.co/HwJ3BxM/QASWA.png' },
                { title: 'Calicut University Athletic Meet 4x100m Gold', award: 'Gold Medal', studentOrTeam: 'QASWA Sprint Squad', category: 'Sports Achievements', date: '2026', image: 'https://i.ibb.co/2Y8pf7KF/work-7.png' },
                { title: 'State Level Cloud Architecture & Coding Hackathon', award: 'First Prize Citation', studentOrTeam: 'Developer Syndicate', category: 'Academic Achievements', date: '2026', image: 'https://i.ibb.co/BV8npvgy/Work-8.png' },
                { title: 'Distinguished Collegiate Governance & Welfare Award', award: 'Best Class Union Award', studentOrTeam: 'Executive Council', category: 'Awards and Recognitions', date: '2026', image: 'https://i.ibb.co/RpStb2cD/HERALD.jpg' },
                { title: 'Inter-Batch Football Championship Trophy', award: 'Champions Trophy', studentOrTeam: 'QASWA Football XI', category: 'Sports Achievements', date: '2025', image: 'https://i.ibb.co/6cZ46S1g/VAGAMON.jpg' },
                { title: 'Inter-Collegiate Parliamentary Debate Best Speaker', award: 'Best Orator Citation', studentOrTeam: 'Musthafa', category: 'Competition Winners', date: '2025', image: 'https://i.ibb.co/NgVgwwHX/image1.jpg' }
            ],
            events: [
                { title: 'QASWA Annual Union Fest 2026', venue: 'College Central Amphitheater', category: 'cultural', date: '2026-12-15' },
                { title: 'Inter-Departmental Athletics & Football Meet', venue: 'Campus Sports Arena', category: 'sports', date: '2026-11-25' },
                { title: 'Technical Symposium & Cloud Dev Conclave', venue: 'Seminar Hall 2', category: 'academic', date: '2026-11-30' }
            ],
            announcements: [
                { title: 'Special General Body Meeting for Union Budget Charter', content: 'All verified 26 union members are requested to convene at Central Auditorium for fiscal review.', priority: 'high' },
                { title: 'Semester Examination Repository & Study Circle Registration', content: 'Access previous semester solved university papers and study guides curated by academic coordinators.', priority: 'medium' }
            ],
            gallery: [
                { caption: 'Vagamon Highlands Class Expedition', category: 'picnic', image: 'https://i.ibb.co/6cZ46S1g/VAGAMON.jpg' },
                { caption: 'Union Annual Inauguration Ceremony', category: 'events', image: 'https://i.ibb.co/NgVgwwHX/image1.jpg' }
            ]
        };
        this.init();
    }

    init() {
        this.createSearchModalHTML();
        this.bindShortcuts();
        this.loadSearchIndices();
    }

    createSearchModalHTML() {
        if (document.getElementById('global-search-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'global-search-modal';
        modal.className = 'global-search-overlay';
        modal.innerHTML = `
            <div class="global-search-box" role="dialog" aria-modal="true" aria-label="Global Search">
                <div class="global-search-header">
                    <i class="fas fa-search search-lens"></i>
                    <input type="text" id="global-search-input" class="global-search-input" placeholder="Search members, committee, coordinators, achievements, events..." autocomplete="off">
                    <span class="search-esc-badge" onclick="window.closeGlobalSearch()">ESC</span>
                </div>
                <div class="global-search-filters" id="search-filter-pills">
                    <button class="search-pill active" data-type="all">All Results</button>
                    <button class="search-pill" data-type="members">Members</button>
                    <button class="search-pill" data-type="committee">Committee</button>
                    <button class="search-pill" data-type="coordinators">Coordinators</button>
                    <button class="search-pill" data-type="achievements">Achievements</button>
                    <button class="search-pill" data-type="events">Events</button>
                    <button class="search-pill" data-type="announcements">Notices</button>
                </div>
                <div class="global-search-body" id="global-search-results">
                    <div class="search-initial-hint">
                        <i class="fas fa-bolt"></i> Type at least 2 characters to search the entire QASWA ecosystem.
                    </div>
                </div>
                <div class="global-search-footer">
                    <span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span>
                    <span><kbd>Enter</kbd> to select</span>
                    <span><kbd>Esc</kbd> to close</span>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const input = document.getElementById('global-search-input');
        if (input) {
            input.addEventListener('input', (e) => this.handleSearchQuery(e.target.value));
        }

        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.close();
        });

        const filterPills = document.querySelectorAll('#search-filter-pills .search-pill');
        filterPills.forEach(pill => {
            pill.addEventListener('click', (e) => {
                filterPills.forEach(p => p.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.handleSearchQuery(input.value);
            });
        });
    }

    bindShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Open on Ctrl+K, Cmd+K, or slash when not typing in form field
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                this.toggle();
            } else if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
                e.preventDefault();
                this.open();
            } else if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    }

    async loadSearchIndices() {
        if (!window.qaswaDB) return;

        try {
            // Load members
            window.qaswaDB.collection('members').onSnapshot(snap => {
                this.cache.members = snap.docs.map(d => ({ id: d.id, ...d.data(), type: 'members', page: 'members.html' }));
            });
            // Load committee
            window.qaswaDB.collection('committee').onSnapshot(snap => {
                this.cache.committee = snap.docs.map(d => ({ id: d.id, ...d.data(), type: 'committee', page: 'committee.html' }));
            });
            // Load coordinators
            window.qaswaDB.collection('coordinators').onSnapshot(snap => {
                this.cache.coordinators = snap.docs.map(d => ({ id: d.id, ...d.data(), type: 'coordinators', page: 'coordinators.html' }));
            });
            // Load achievements
            window.qaswaDB.collection('achievements').onSnapshot(snap => {
                this.cache.achievements = snap.docs.map(d => ({ id: d.id, ...d.data(), type: 'achievements', page: 'achievements.html' }));
            });
            // Load events
            window.qaswaDB.collection('events').onSnapshot(snap => {
                this.cache.events = snap.docs.map(d => ({ id: d.id, ...d.data(), type: 'events', page: 'events.html' }));
            });
            // Load announcements
            window.qaswaDB.collection('announcements').onSnapshot(snap => {
                this.cache.announcements = snap.docs.map(d => ({ id: d.id, ...d.data(), type: 'announcements', page: 'announcements.html' }));
            });
            // Load gallery
            window.qaswaDB.collection('gallery').onSnapshot(snap => {
                this.cache.gallery = snap.docs.map(d => ({ id: d.id, ...d.data(), type: 'gallery', page: 'gallery.html' }));
            });
        } catch (e) {
            console.warn('Global search indexer notice:', e.message);
        }
    }

    open() {
        const modal = document.getElementById('global-search-modal');
        if (!modal) return;
        modal.classList.add('active');
        this.isOpen = true;
        document.body.style.overflow = 'hidden';
        setTimeout(() => {
            const input = document.getElementById('global-search-input');
            if (input) {
                input.value = '';
                input.focus();
            }
            this.handleSearchQuery('');
        }, 50);
    }

    close() {
        const modal = document.getElementById('global-search-modal');
        if (!modal) return;
        modal.classList.remove('active');
        this.isOpen = false;
        document.body.style.overflow = '';
    }

    toggle() {
        if (this.isOpen) this.close();
        else this.open();
    }

    handleSearchQuery(query) {
        const resultsContainer = document.getElementById('global-search-results');
        if (!resultsContainer) return;

        const cleanQ = (query || '').toLowerCase().trim();
        const activePill = document.querySelector('#search-filter-pills .search-pill.active');
        const filterType = activePill ? activePill.getAttribute('data-type') : 'all';

        if (cleanQ.length < 2) {
            resultsContainer.innerHTML = `
                <div class="search-initial-hint">
                    <i class="fas fa-search"></i> Start typing to search 26 members, leadership, coordinators, achievements, and notices.
                </div>
            `;
            return;
        }

        const hits = [];

        // Search Members
        if (filterType === 'all' || filterType === 'members') {
            this.cache.members.forEach(m => {
                const text = `${m.name || ''} ${m.roll || ''} ${m.district || ''} ${m.role || ''}`.toLowerCase();
                if (text.includes(cleanQ)) {
                    hits.push({
                        title: m.name,
                        subtitle: `${m.roll || 'QAS'} • ${m.district || 'Kerala'} • ${m.role || 'Member'}`,
                        icon: 'fa-user',
                        badge: 'Member',
                        url: `members.html?q=${encodeURIComponent(m.name)}`,
                        img: m.image
                    });
                }
            });
        }

        // Search Committee
        if (filterType === 'all' || filterType === 'committee') {
            this.cache.committee.forEach(c => {
                const text = `${c.name || ''} ${c.role || ''} ${c.tenure || ''}`.toLowerCase();
                if (text.includes(cleanQ)) {
                    hits.push({
                        title: `${c.name} (${c.role})`,
                        subtitle: `Executive Cabinet ${c.tenure || '2026-2027'}`,
                        icon: 'fa-user-shield',
                        badge: 'Committee',
                        url: `committee.html?q=${encodeURIComponent(c.name)}`,
                        img: c.image
                    });
                }
            });
        }

        // Search Coordinators
        if (filterType === 'all' || filterType === 'coordinators') {
            this.cache.coordinators.forEach(co => {
                const text = `${co.name || ''} ${co.role || ''} ${co.department || ''}`.toLowerCase();
                if (text.includes(cleanQ)) {
                    hits.push({
                        title: `${co.name} — ${co.role}`,
                        subtitle: `${co.department} • Coordinator`,
                        icon: 'fa-user-tie',
                        badge: 'Coordinator',
                        url: `coordinators.html?q=${encodeURIComponent(co.name)}`,
                        img: co.image
                    });
                }
            });
        }

        // Search Achievements
        if (filterType === 'all' || filterType === 'achievements') {
            this.cache.achievements.forEach(a => {
                const text = `${a.title || ''} ${a.studentOrTeam || ''} ${a.award || ''} ${a.category || ''}`.toLowerCase();
                if (text.includes(cleanQ)) {
                    hits.push({
                        title: a.title,
                        subtitle: `${a.award || 'Honor'} • ${a.studentOrTeam || 'Union Team'} (${a.date || ''})`,
                        icon: 'fa-trophy',
                        badge: 'Achievement',
                        url: `achievements.html`,
                        img: a.image
                    });
                }
            });
        }

        // Search Events
        if (filterType === 'all' || filterType === 'events') {
            this.cache.events.forEach(ev => {
                const text = `${ev.title || ''} ${ev.venue || ''} ${ev.category || ''} ${ev.description || ''}`.toLowerCase();
                if (text.includes(cleanQ)) {
                    hits.push({
                        title: ev.title,
                        subtitle: `${ev.venue || 'Campus'} • ${ev.date ? new Date(ev.date).toLocaleDateString() : ''}`,
                        icon: 'fa-calendar-alt',
                        badge: 'Event',
                        url: `events.html`,
                        img: ev.image
                    });
                }
            });
        }

        // Search Announcements
        if (filterType === 'all' || filterType === 'announcements') {
            this.cache.announcements.forEach(ann => {
                const text = `${ann.title || ''} ${ann.content || ''} ${ann.priority || ''}`.toLowerCase();
                if (text.includes(cleanQ)) {
                    hits.push({
                        title: ann.title,
                        subtitle: (ann.content || '').substring(0, 90) + '...',
                        icon: 'fa-bullhorn',
                        badge: 'Notice',
                        url: `announcements.html`
                    });
                }
            });
        }

        // Search Gallery
        if (filterType === 'all' || filterType === 'gallery') {
            this.cache.gallery.forEach(g => {
                const text = `${g.caption || ''} ${g.category || ''}`.toLowerCase();
                if (text.includes(cleanQ)) {
                    hits.push({
                        title: g.caption || `${(g.category || 'Union').toUpperCase()} Memory`,
                        subtitle: `Visual Archive • ${(g.category || 'Events').toUpperCase()}`,
                        icon: 'fa-image',
                        badge: 'Gallery',
                        url: `gallery.html`,
                        img: g.thumbUrl || g.image
                    });
                }
            });
        }

        if (hits.length === 0) {
            resultsContainer.innerHTML = `
                <div class="search-empty-state">
                    <i class="fas fa-folder-open"></i>
                    <h4>No matches found for "${window.sanitizeHTML(query)}"</h4>
                    <p>Try searching by first name, roll number, event title, or category.</p>
                </div>
            `;
            return;
        }

        let html = `<div class="search-results-list">`;
        hits.slice(0, 15).forEach((h, index) => {
            const imgThumb = h.img ? `<img src="${h.img}" class="search-result-thumb" alt="Thumb">` : `<div class="search-result-icon"><i class="fas ${h.icon}"></i></div>`;
            html += `
                <a href="${h.url}" class="search-result-item" tabindex="${index + 1}">
                    ${imgThumb}
                    <div class="search-result-details">
                        <div class="search-result-title">${window.sanitizeHTML(h.title)}</div>
                        <div class="search-result-sub">${window.sanitizeHTML(h.subtitle)}</div>
                    </div>
                    <span class="search-result-badge">${h.badge}</span>
                    <i class="fas fa-chevron-right search-result-arrow"></i>
                </a>
            `;
        });
        html += `</div>`;

        resultsContainer.innerHTML = html;
    }
}

// Global initialization
let qaswaGlobalSearchInstance = null;
document.addEventListener('DOMContentLoaded', () => {
    qaswaGlobalSearchInstance = new QaswaGlobalSearch();
    window.openGlobalSearch = () => qaswaGlobalSearchInstance && qaswaGlobalSearchInstance.open();
    window.closeGlobalSearch = () => qaswaGlobalSearchInstance && qaswaGlobalSearchInstance.close();
});
