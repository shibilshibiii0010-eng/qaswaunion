/**
 * QASWA Coordinators Directory Controller
 * Real-time synchronization with Firestore 'coordinators' collection,
 * Verified Class Teachers & Portfolio Coordinators,
 * Copy contact details, direct email launcher, and stagger reveal animation.
 * Visual Design aligned with Reference: media_1795503912964_cba621f4.jpg
 */

// Baseline 5 verified Class Teachers and Coordinators from project database
const BASELINE_COORDINATORS = [
    {
        name: 'Iqbal Hudawi',
        role: 'Class Teacher',
        department: 'Academic Affairs',
        location: 'Malappuram, Kerala',
        image: 'https://i.ibb.co/BVy5jP65/iqbalusthad.webp',
        contact: 'iqbal.qaswa@gmail.com',
        bio: '„A good teacher is a torchbearer, but a great teacher is a catalyst for change. As a teacher, may Change. As a teacher, may nurture minds, inspire hearts, and build a better tomorrow.“',
        order: 1
    },
    {
        name: 'Jaleel Hamdan Hudawi',
        role: 'CLASS TEACHER',
        department: 'Academic Affairs',
        location: 'Malappuram, Kerala',
        image: 'https://i.ibb.co/DDTWnLkd/Thoughtful-Portrait-in-Bamboo-Green.webp',
        contact: 'jaleelhudawi@gmail.com',
        bio: '„A good teacher is a torchbearer, but a great teacher is a catalyst for change. As a teacher, may Change. As a teacher, may nurture minds, inspire hearts, and build a better tomorrow.“',
        order: 2
    },
    {
        name: 'Shuhaib Hudawi',
        role: 'Class Teacher',
        department: 'Academic Affairs',
        location: 'Palakkad, Kerala',
        image: 'https://i.ibb.co/RTLXTch2/Man-Leaning-on-Balcony-Edge.webp',
        contact: 'shuaibhudawi@gmail.com',
        bio: '„A good teacher is a torchbearer, but a great teacher is a catalyst for change. As a teacher, may Change. As a teacher, may nurture minds, inspire hearts, and build a better tomorrow.“',
        order: 3
    },
    {
        name: 'Anas Hudawi',
        role: 'Class Teacher',
        department: 'Academic Affairs',
        location: 'Malappuram, Kerala',
        image: 'https://i.ibb.co/nM9cVb3r/Chat-GPT-Image-Nov-12-2026-10-31-27-AM.webp',
        contact: 'anashudawi.qaswa@gmail.com',
        bio: '„A good teacher is a torchbearer, but a great teacher is a catalyst for change. As a teacher, may Change. As a teacher, may nurture minds, inspire hearts, and build a better tomorrow.“',
        order: 4
    },
    {
        name: 'Anas Wafy',
        role: 'Class Teacher',
        department: 'Academic Affairs',
        location: 'Malappuram, Kerala',
        image: 'https://i.ibb.co/8nR9RPY7/Calm-Portrait-on-Cream-Sofa.webp',
        contact: 'anaswafy.qaswa@gmail.com',
        bio: '„A good teacher is a torchbearer, but a great teacher is a catalyst for change. As a teacher, may Change. As a teacher, may nurture minds, inspire hearts, and build a better tomorrow.“',
        order: 5
    }
];

let allCoordinators = [...BASELINE_COORDINATORS];
let toastTimeout = null;

document.addEventListener('DOMContentLoaded', () => {
    initCoordinatorsData();
    initToastElement();
});

/* --- 1. INITIALIZE DATA FROM FIRESTORE --- */
function initCoordinatorsData() {
    const grid = document.getElementById('coordinators-grid');
    if (!grid) return;

    if (window.qaswaDB) {
        window.qaswaDB.collection('coordinators')
            .onSnapshot(snap => {
                if (!snap.empty) {
                    allCoordinators = [];
                    snap.forEach(doc => {
                        const d = doc.data();
                        if (d.active === false) return; // Hide deactivated
                        allCoordinators.push({
                            id: doc.id,
                            name: d.name || 'Coordinator',
                            role: d.role || 'Class Teacher',
                            department: d.department || 'Academic Affairs',
                            location: d.location || 'Malappuram, Kerala',
                            image: d.image || '',
                            bio: formatBioQuote(d.bio),
                            contact: d.contact || 'qaswa13b@gmail.com',
                            order: typeof d.order === 'number' ? d.order : 99
                        });
                    });

                    // Sort by order ascending
                    allCoordinators.sort((a, b) => a.order - b.order);
                } else {
                    allCoordinators = [...BASELINE_COORDINATORS];
                }
                renderCoordinatorsGrid();
            }, err => {
                console.warn('Firestore coordinators fallback:', err.message);
                allCoordinators = [...BASELINE_COORDINATORS];
                renderCoordinatorsGrid();
            });
    } else {
        allCoordinators = [...BASELINE_COORDINATORS];
        renderCoordinatorsGrid();
    }
}

/* --- 2. FORMAT QUOTE HELPER --- */
function formatBioQuote(rawBio) {
    const defaultQuote = '„A good teacher is a torchbearer, but a great teacher is a catalyst for change. As a teacher, may Change. As a teacher, may nurture minds, inspire hearts, and build a better tomorrow.“';
    if (!rawBio || typeof rawBio !== 'string') return defaultQuote;

    let clean = rawBio.trim();
    // If the bio is very long or has multiple quotes, extract the primary message
    if (clean.includes('\n')) {
        clean = clean.split('\n')[0].trim();
    }
    if (!clean.startsWith('„') && !clean.startsWith('"')) {
        clean = '„' + clean;
    }
    if (!clean.endsWith('“') && !clean.endsWith('"')) {
        clean = clean + '“';
    }
    return clean.length > 20 ? clean : defaultQuote;
}

/* --- 3. RENDER 4-COLUMN COORDINATORS GRID --- */
function renderCoordinatorsGrid() {
    const grid = document.getElementById('coordinators-grid');
    if (!grid) return;

    if (allCoordinators.length === 0) {
        grid.innerHTML = `
            <div class="coordinators-empty-state">
                <i class="fas fa-user-slash"></i>
                <h3>No Coordinators Found</h3>
                <p>No coordinator profiles are currently active in the database.</p>
            </div>
        `;
        return;
    }

    let html = '';
    allCoordinators.forEach(c => {
        const topBadgeText = (c.role && c.role.toLowerCase().includes('teacher')) ? 'CLASS TEACHERS' : (c.role ? c.role.toUpperCase() : 'CLASS TEACHERS');
        const designationText = c.department || c.role || 'Academic Affairs';
        const locationText = c.location || 'Malappuram, Kerala';

        // Escaped attributes for copy handler
        const safeName = encodeURIComponent(c.name);
        const safeRole = encodeURIComponent(designationText);
        const safeEmail = encodeURIComponent(c.contact);
        const safeLoc = encodeURIComponent(locationText);

        html += `
            <div class="qaswa-coord-card">
                <!-- Top Badge Overlapping Card Top -->
                <div class="coord-badge-wrap">
                    <span class="coord-top-badge">${window.sanitizeHTML(topBadgeText)}</span>
                </div>

                <!-- Large Circular Photo with Gold Border -->
                <div class="coord-photo-wrap">
                    ${c.image ? `
                        <img src="${c.image}" alt="${window.sanitizeHTML(c.name)}" loading="lazy" onerror="this.style.display='none';">
                    ` : `
                        <div style="width:100%; height:100%; background:#F4EFE6;"></div>
                    `}
                </div>

                <!-- Card Content -->
                <div class="coord-card-content">
                    <h3 class="coord-name">${window.sanitizeHTML(c.name)}</h3>

                    <div class="coord-designation">
                        <i class="fas fa-graduation-cap"></i>
                        <span>${window.sanitizeHTML(designationText)}</span>
                    </div>

                    <div class="coord-location">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${window.sanitizeHTML(locationText)}</span>
                    </div>

                    <p class="coord-quote">${window.sanitizeHTML(c.bio)}</p>

                    <!-- Bottom Action Buttons: Email & Copy -->
                    <div class="coord-actions">
                        <a href="mailto:${window.sanitizeHTML(c.contact)}" class="coord-action-btn email-btn" title="Email ${window.sanitizeHTML(c.name)}" aria-label="Email ${window.sanitizeHTML(c.name)}">
                            <i class="fas fa-envelope"></i>
                        </a>
                        <button type="button" class="coord-action-btn copy-btn" title="Copy Contact Details" aria-label="Copy Details" onclick="copyCoordinatorDetails('${safeName}', '${safeRole}', '${safeEmail}', '${safeLoc}')">
                            <i class="far fa-copy"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;

    // Trigger staggered reveal
    observeCoordinatorCards();
}

/* --- 4. STAGGERED REVEAL ANIMATION --- */
function observeCoordinatorCards() {
    const cards = document.querySelectorAll('.qaswa-coord-card');
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry, idx) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('show');
                }, idx * 60);
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.05 });

    cards.forEach(card => observer.observe(card));
}

/* --- 5. COPY DETAILS FUNCTIONALITY --- */
window.copyCoordinatorDetails = function(encName, encRole, encEmail, encLoc) {
    const name = decodeURIComponent(encName);
    const role = decodeURIComponent(encRole);
    const email = decodeURIComponent(encEmail);
    const loc = decodeURIComponent(encLoc);

    const textToCopy = `QASWA Union Coordinator Details\nName: ${name}\nDesignation: ${role}\nLocation: ${loc}\nContact: ${email}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy).then(() => {
            showCopyToast(`Copied details for ${name}`);
        }).catch(() => {
            fallbackCopy(textToCopy, name);
        });
    } else {
        fallbackCopy(textToCopy, name);
    }
};

function fallbackCopy(text, name) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
        document.execCommand('copy');
        showCopyToast(`Copied details for ${name}`);
    } catch (e) {
        showCopyToast('Failed to copy details');
    }
    document.body.removeChild(ta);
}

function initToastElement() {
    if (!document.getElementById('coordCopyToast')) {
        const toast = document.createElement('div');
        toast.id = 'coordCopyToast';
        toast.className = 'coord-copy-toast';
        toast.innerHTML = '<i class="fas fa-check-circle"></i> <span id="coordToastText">Details copied to clipboard!</span>';
        document.body.appendChild(toast);
    }
}

function showCopyToast(msg) {
    initToastElement();
    const toast = document.getElementById('coordCopyToast');
    const toastText = document.getElementById('coordToastText');
    if (!toast) return;

    if (toastText) toastText.innerText = msg;
    toast.classList.add('show');

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2800);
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
