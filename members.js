/**
 * QASWA Members Directory Controller
 * Real-time synchronization with Firestore 'members' collection,
 * 26 verified baseline class members, instant multi-attribute search,
 * district & role filter chips, and smooth IntersectionObserver reveal animations.
 * Visual Design aligned with Reference: media_1795503335320_6ddedf86.jpg
 */

// Baseline 26 verified members (matching Firestore records and reference image)
const BASELINE_26_MEMBERS = [
    { name: 'Aseem', district: 'Malappuram', image: '497.JPG', roll: '497', role: 'Treasurer' },
    { name: 'Hisham', district: 'Malappuram', image: '509.JPG', roll: '509', role: 'Member' },
    { name: 'Umarshan', district: 'Malappuram', image: '521.JPG', roll: '521', role: 'Member' },
    { name: 'Ahdhal', district: 'Palakkad', image: '511.JPG', roll: '511', role: 'Executive' },
    { name: 'Rayyan', district: 'Malappuram', image: '505.JPG', roll: '505', role: 'Executive' },
    { name: 'Shibil', district: 'Malappuram', image: '489.JPG', roll: '489', role: 'Executive' },
    { name: 'Mis\'ab', district: 'Palakkad', image: '504.JPG', roll: '504', role: 'Executive' },
    { name: 'Nihal', district: 'Malappuram', image: '459.JPG', roll: '459', role: 'Member' },
    { name: 'Sahal', district: 'Palakkad', image: '508.JPG', roll: '508', role: 'Member' },
    { name: 'Abdurahman', district: 'Malappuram', image: '486.JPG', roll: '486', role: 'Member' },
    { name: 'Yahqoob', district: 'Palakkad', image: '518.JPG', roll: '518', role: 'Treasurer' },
    { name: 'Husni', district: 'Palakkad', image: '502.JPG', roll: '502', role: 'Member' },
    { name: 'Ziyad', district: 'Malappuram', image: '483.JPG', roll: '483', role: 'Vice President' },
    { name: 'Riswan', district: 'Malappuram', image: '513.JPG', roll: '513', role: 'Treasurer' },
    { name: 'Shibil', district: 'Palakkad', image: 'https://i.ibb.co/gLFbcTjv/Whats-App-Image-2026-10-13-at-3-39-35-PM.webp', roll: '514', role: 'Executive' },
    { name: 'Ameen', district: 'Malappuram', image: '470.JPG', roll: '470', role: 'Member' },
    { name: 'Mikhdad', district: 'Malappuram', image: '492.JPG', roll: '492', role: 'Member' },
    { name: 'Adhil', district: 'Malappuram', image: '484.JPG', roll: '484', role: 'Executive' },
    { name: 'Sawad', district: 'Malappuram', image: '487.JPG', roll: '487', role: 'Member' },
    { name: 'Riswan', district: 'Malappuram', image: '519.JPG', roll: '519', role: 'President' },
    { name: 'Shayal', district: 'Malappuram', image: '496.JPG', roll: '496', role: 'Executive' },
    { name: 'Sahad', district: 'Palakkad', image: '490.JPG', roll: '490', role: 'Executive' },
    { name: 'Rinshad', district: 'Palakkad', image: '495.JPG', roll: '495', role: 'Executive' },
    { name: 'Musthafa', district: 'Malappuram', image: '515.JPG', roll: '515', role: 'Secretary' },
    { name: 'Hanan', district: 'Malappuram', image: '507.JPG', roll: '507', role: 'Member' },
    { name: 'Anas', district: 'Malappuram', image: '480.JPG', roll: '480', role: 'Member' }
];

let allMembers = [...BASELINE_26_MEMBERS];
let filteredMembers = [...BASELINE_26_MEMBERS];
let currentDistrictFilter = 'all';
let currentSearchQuery = '';

document.addEventListener('DOMContentLoaded', () => {
    initMembersData();
    initMembersControls();
});

/* --- 1. INITIALIZE MEMBERS DATA --- */
function initMembersData() {
    const grid = document.getElementById('members-grid');
    if (!grid) return;

    if (window.qaswaDB) {
        window.qaswaDB.collection('members')
            .onSnapshot(snapshot => {
                if (!snapshot.empty) {
                    allMembers = [];
                    snapshot.forEach(doc => {
                        const data = doc.data();
                        const rollVal = data.roll || (data.image ? data.image.replace(/[^0-9]/g, '') : 'MEM');
                        allMembers.push({
                            id: doc.id,
                            name: data.name || 'Member',
                            district: data.district || (data.location && data.location.includes('Palakkad') ? 'Palakkad' : 'Malappuram'),
                            location: data.location || `${data.district || 'Malappuram'}, Kerala`,
                            image: data.image || 'qaswa.jpg',
                            roll: rollVal,
                            role: data.role || 'Member'
                        });
                    });
                } else {
                    allMembers = [...BASELINE_26_MEMBERS];
                }
                applyMemberFilters();
                updateChipCounts();
            }, err => {
                console.warn('Firestore members fallback:', err.message);
                allMembers = [...BASELINE_26_MEMBERS];
                applyMemberFilters();
                updateChipCounts();
            });
    } else {
        allMembers = [...BASELINE_26_MEMBERS];
        applyMemberFilters();
        updateChipCounts();
    }
}

/* --- 2. SEARCH & DISTRICT FILTER CONTROLS --- */
function initMembersControls() {
    const searchInput = document.getElementById('members-search');
    if (searchInput) {
        // Prepopulate query from URL parameter
        const urlParams = new URLSearchParams(window.location.search);
        const qParam = urlParams.get('q');
        if (qParam) {
            searchInput.value = qParam;
            currentSearchQuery = qParam.toLowerCase().trim();
            applyMemberFilters();
        }

        searchInput.addEventListener('input', (e) => {
            currentSearchQuery = e.target.value.toLowerCase().trim();
            applyMemberFilters();
        });
    }

    const pills = document.querySelectorAll('.member-filter-pill, .member-chip');
    pills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            pills.forEach(p => p.classList.remove('active'));
            const targetPill = e.currentTarget;
            targetPill.classList.add('active');
            currentDistrictFilter = targetPill.getAttribute('data-district') || 'all';
            applyMemberFilters();
        });
    });
}

function updateChipCounts() {
    const countAll = document.getElementById('count-mem-all');
    const countMlp = document.getElementById('count-mem-mlp');
    const countPkd = document.getElementById('count-mem-pkd');
    const countExec = document.getElementById('count-mem-exec');

    if (countAll) countAll.innerText = allMembers.length;
    if (countMlp) countMlp.innerText = allMembers.filter(m => (m.district || '').toLowerCase().includes('malappuram')).length;
    if (countPkd) countPkd.innerText = allMembers.filter(m => (m.district || '').toLowerCase().includes('palakkad')).length;
    if (countExec) countExec.innerText = allMembers.filter(m => m.role && m.role.toLowerCase() !== 'member').length;
}

function applyMemberFilters() {
    filteredMembers = allMembers.filter(member => {
        const dist = (member.district || '').toLowerCase();
        const role = (member.role || '').toLowerCase();
        const name = (member.name || '').toLowerCase();
        const roll = (member.roll || '').toString().toLowerCase();

        let matchesDistrict = true;
        if (currentDistrictFilter === 'malappuram') {
            matchesDistrict = dist.includes('malappuram');
        } else if (currentDistrictFilter === 'palakkad') {
            matchesDistrict = dist.includes('palakkad');
        } else if (currentDistrictFilter === 'executive') {
            matchesDistrict = role !== 'member';
        }

        const matchesSearch = !currentSearchQuery ||
            name.includes(currentSearchQuery) ||
            roll.includes(currentSearchQuery) ||
            dist.includes(currentSearchQuery) ||
            role.includes(currentSearchQuery);

        return matchesDistrict && matchesSearch;
    });

    renderMembersGrid();
}

/* --- 3. RENDER MEMBERS GRID (MATCHING REFERENCE IMAGE) --- */
function renderMembersGrid() {
    const grid = document.getElementById('members-grid');
    if (!grid) return;

    if (filteredMembers.length === 0) {
        grid.innerHTML = `
            <div class="members-empty-state">
                <i class="fas fa-user-slash"></i>
                <h3>No Members Found</h3>
                <p>No class members matched your query "${window.sanitizeHTML(currentSearchQuery)}".</p>
            </div>
        `;
        return;
    }

    let html = '';
    filteredMembers.forEach(member => {
        const districtName = member.district || 'Malappuram';
        const rollDisplay = member.roll || (member.image ? member.image.replace(/[^0-9]/g, '') : '');

        html += `
            <div class="qaswa-member-card">
                <div class="member-avatar-wrap">
                    <img src="${member.image}" alt="${window.sanitizeHTML(member.name)}" loading="lazy">
                </div>
                <div class="member-card-body">
                    <h3 class="member-card-name">${window.sanitizeHTML(member.name)}</h3>
                    <div class="member-card-location">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${window.sanitizeHTML(districtName)}, Kerala</span>
                    </div>
                    <div class="member-card-tags">
                        <span class="member-role-badge">${window.sanitizeHTML(member.role)}</span>
                        ${rollDisplay ? `<span class="member-roll-num">${window.sanitizeHTML(rollDisplay)}</span>` : ''}
                    </div>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;

    // Trigger staggered reveal
    observeMemberCards();
}

function observeMemberCards() {
    const cards = document.querySelectorAll('.qaswa-member-card');
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry, idx) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('show');
                }, idx * 25);
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.05 });

    cards.forEach(card => observer.observe(card));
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
