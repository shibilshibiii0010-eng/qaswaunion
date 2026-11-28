/**
 * QASWA Core Committee & Leadership Archive Controller
 * Aligned with Reference: media_1795522471216_6a30091c.jpg
 * Real-time synchronization with Firestore 'committee' collection,
 * Multi-tenure historical archives (2021-2027), search, tenure filtering,
 * and contact copy/email functionality.
 */

// Fallback data for 2026-2027 incumbent executive cabinet
const FALLBACK_2026 = [
    { name: 'Riswan P', role: 'President', image: 'https://i.ibb.co/rRNcL1Cs/519.jpg', location: 'Malappuram, Kerala', email: 'riswan.qaswa@gmail.com' },
    { name: 'Musthafa O', role: 'General Secretary', image: 'https://i.ibb.co/BHCTNqw0/515.jpg', location: 'Malappuram, Kerala', email: 'musthafa.qaswa@gmail.com' },
    { name: 'Yahqoob VK', role: 'Treasurer', image: 'https://i.ibb.co/5X1CYyNf/518.jpg', location: 'Palakkad, Kerala', email: 'yahqoob.qaswa@gmail.com' },
    { name: 'Ziyad V', role: 'Vice President', image: 'https://i.ibb.co/XkFfJQcF/483.jpg', location: 'Malappuram, Kerala', email: 'ziyad.qaswa@gmail.com' },
    { name: 'Ameen PK', role: 'Joint Secretary', image: '470.JPG', location: 'Malappuram, Kerala', email: 'ameen.qaswa@gmail.com' }
];

let toastTimeout = null;

document.addEventListener('DOMContentLoaded', () => {
    initLiveCommittee();
    initCommitteeSearch();
    initTenureFilters();
    checkUrlParams();
    observeCommitteeCards();
});

function getCommitteeRank(m) {
    if (m.order) return Number(m.order);
    const r = (m.role || '').toLowerCase();
    if (r.includes('president') && !r.includes('vice')) return 1;
    if (r.includes('secretary') && !r.includes('joint')) return 2;
    if (r.includes('treasurer')) return 3;
    if (r.includes('vice president')) return 4;
    if (r.includes('joint')) return 5;
    return 10;
}

/**
 * Resolves accurate single district for executive officers:
 * - Riswan P: Malappuram, Kerala (Palakkad removed)
 * - Musthafa O: Malappuram, Kerala (Palakkad removed)
 * - Yahqoob VK: Palakkad, Kerala (Malappuram removed)
 * - Ziyad V: Malappuram, Kerala (Palakkad removed)
 * - Ameen PK: Malappuram, Kerala
 */
function getResolvedMemberLocation(member) {
    const n = (member.name || '').toLowerCase();
    if (n.includes('yahqoob')) {
        return 'Palakkad, Kerala';
    }
    if (n.includes('riswan') || n.includes('musthafa') || n.includes('ziyad') || n.includes('ameen')) {
        return 'Malappuram, Kerala';
    }
    const raw = member.location || member.district || '';
    if (raw.includes('Palakkad') && raw.includes('Malappuram')) {
        return 'Malappuram, Kerala';
    }
    return raw || 'Malappuram, Kerala';
}

/* --- 1. FIRESTORE LIVE SYNC FOR CURRENT TENURE (2026-2027) --- */
function initLiveCommittee() {
    const container = document.getElementById('committee-container');
    if (!container) return;

    if (window.qaswaDB) {
        window.qaswaDB.collection('committee')
            .onSnapshot(snapshot => {
                if (!snapshot.empty) {
                    const list = [];
                    snapshot.forEach(doc => {
                        const m = doc.data();
                        const r = (m.role || '').toLowerCase();
                        if (!r.includes('magazine')) {
                            const correctLoc = getResolvedMemberLocation(m);
                            if (m.location !== correctLoc && doc.ref && typeof doc.ref.update === 'function') {
                                m.location = correctLoc;
                                doc.ref.update({ location: correctLoc }).catch(() => {});
                            }
                            m.location = correctLoc;
                            list.push(m);
                        }
                    });
                    list.sort((a, b) => getCommitteeRank(a) - getCommitteeRank(b));
                    container.innerHTML = '';
                    list.forEach(member => {
                        renderMemberCard(container, member);
                    });
                } else {
                    renderFallback2026(container);
                }
                observeCommitteeCards();
            }, err => {
                console.warn('Live committee listener notice:', err.message);
                renderFallback2026(container);
                observeCommitteeCards();
            });
    } else {
        renderFallback2026(container);
        observeCommitteeCards();
    }
}

function renderMemberCard(container, member) {
    const roleUpper = (member.role || 'EXECUTIVE MEMBER').toUpperCase();
    const nameSanitized = window.sanitizeHTML ? window.sanitizeHTML(member.name || 'Leader') : (member.name || 'Leader');
    const roleSanitized = window.sanitizeHTML ? window.sanitizeHTML(member.role || 'Executive Member') : (member.role || 'Executive Member');
    const resolvedLoc = getResolvedMemberLocation(member);
    const locationSanitized = window.sanitizeHTML ? window.sanitizeHTML(resolvedLoc) : resolvedLoc;
    const emailSanitized = member.email || `${member.name.toLowerCase().replace(/[^a-z]/g, '')}.qaswa@gmail.com`;
    const imageSrc = member.image || '490.JPG';

    const cardHtml = `
        <div class="qaswa-comm-card show" data-name="${nameSanitized.toLowerCase()}" data-role="${roleSanitized.toLowerCase()}" data-tenure="2026-2027">
            <div class="comm-badge-wrap">
                <span class="comm-card-role-badge">${roleUpper}</span>
            </div>
            <div class="comm-photo-wrap">
                <img src="${imageSrc}" alt="${nameSanitized}" loading="lazy" onerror="this.onerror=null; this.src='490.JPG';">
            </div>
            <div class="comm-card-content">
                <h3 class="comm-member-name">${nameSanitized}</h3>
                <div class="comm-designation-text">
                    <i class="fas fa-user-shield"></i>
                    <span>${roleSanitized}</span>
                </div>
                <div class="comm-location-text">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${locationSanitized}</span>
                </div>
                <div class="comm-card-actions">
                    <a href="mailto:${emailSanitized}" class="comm-action-btn email-btn" title="Email ${nameSanitized}" aria-label="Email ${nameSanitized}">
                        <i class="fas fa-envelope"></i>
                    </a>
                    <button type="button" class="comm-action-btn copy-btn" title="Copy Contact Details" aria-label="Copy Details" onclick="copyCommitteeDetails('${encodeURIComponent(member.name)}', '${encodeURIComponent(member.role)}', '${encodeURIComponent(emailSanitized)}', '${encodeURIComponent(locationSanitized)}')">
                        <i class="far fa-copy"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', cardHtml);
}

function renderFallback2026(container) {
    container.innerHTML = '';
    FALLBACK_2026.forEach(m => renderMemberCard(container, m));
}

/* --- 2. SEARCH COMMITTEE LEADERS --- */
function initCommitteeSearch() {
    const searchInput = document.getElementById('comm-search');
    if (!searchInput) return;

    function doFilter(query) {
        const cards = document.querySelectorAll('.qaswa-comm-card');
        const yearSections = document.querySelectorAll('.year-section');
        const emptyState = document.getElementById('comm-empty-state');
        let totalVisibleCards = 0;

        cards.forEach(card => {
            const name = (card.getAttribute('data-name') || '').toLowerCase();
            const role = (card.getAttribute('data-role') || '').toLowerCase();
            const text = card.innerText.toLowerCase();

            if (!query || name.includes(query) || role.includes(query) || text.includes(query)) {
                card.style.display = 'flex';
                totalVisibleCards++;
            } else {
                card.style.display = 'none';
            }
        });

        // Hide empty sections during search
        yearSections.forEach(sec => {
            const visibleCards = sec.querySelectorAll('.qaswa-comm-card[style*="display: flex"], .qaswa-comm-card:not([style*="display: none"])');
            const hasVisible = Array.from(visibleCards).some(c => c.style.display !== 'none');
            sec.style.display = hasVisible ? 'block' : 'none';
        });

        if (emptyState) {
            emptyState.style.display = (totalVisibleCards === 0) ? 'block' : 'none';
        }
    }

    searchInput.addEventListener('input', (e) => {
        doFilter(e.target.value.toLowerCase().trim());
    });
}

/* --- 3. TENURE FILTER BUTTONS --- */
function initTenureFilters() {
    const buttons = document.querySelectorAll('.tenure-filter-pill');
    const sections = document.querySelectorAll('.year-section');
    const emptyState = document.getElementById('comm-empty-state');

    buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            buttons.forEach(b => b.classList.remove('active'));
            const targetBtn = e.currentTarget;
            targetBtn.classList.add('active');

            const tenure = targetBtn.getAttribute('data-tenure');

            sections.forEach(sec => {
                const secTenure = sec.getAttribute('data-tenure');
                if (tenure === 'all' || secTenure === tenure) {
                    sec.style.display = 'block';
                } else {
                    sec.style.display = 'none';
                }
            });

            if (emptyState) emptyState.style.display = 'none';

            // Reset search input on tenure switch
            const searchInput = document.getElementById('comm-search');
            if (searchInput && searchInput.value) {
                searchInput.value = '';
                document.querySelectorAll('.qaswa-comm-card').forEach(c => c.style.display = 'flex');
            }
        });
    });
}

function checkUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const qParam = urlParams.get('q');
    if (qParam) {
        const searchInput = document.getElementById('comm-search');
        if (searchInput) {
            searchInput.value = qParam;
            searchInput.dispatchEvent(new Event('input'));
        }
    }

    const tenureParam = urlParams.get('tenure');
    if (tenureParam) {
        const targetBtn = document.querySelector(`.tenure-filter-pill[data-tenure="${tenureParam}"]`);
        if (targetBtn) {
            targetBtn.click();
        }
    }
}

/* --- 4. COPY COMMITTEE DETAILS TO CLIPBOARD --- */
window.copyCommitteeDetails = function(nameEncoded, roleEncoded, emailEncoded, locationEncoded) {
    const name = decodeURIComponent(nameEncoded);
    const role = decodeURIComponent(roleEncoded);
    const email = decodeURIComponent(emailEncoded);
    const location = decodeURIComponent(locationEncoded);

    const detailsText = `QASWA College Class Union – Leadership Profile\nName: ${name}\nDesignation: ${role}\nLocation: ${location}\nEmail: ${email}\nCollege: Sheikh Fareed Auliya Da'wa College (SFADC), Odamala`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(detailsText).then(() => {
            showCommitteeToast(`Copied ${name}'s contact details!`);
        }).catch(() => {
            fallbackCopyText(detailsText, name);
        });
    } else {
        fallbackCopyText(detailsText, name);
    }
};

function fallbackCopyText(text, name) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
        document.execCommand('copy');
        showCommitteeToast(`Copied ${name}'s contact details!`);
    } catch (err) {
        showCommitteeToast('Failed to copy details');
    }
    document.body.removeChild(textArea);
}

function showCommitteeToast(message) {
    const toast = document.getElementById('commToast');
    const msgEl = document.getElementById('commToastMsg');
    if (!toast || !msgEl) return;

    msgEl.innerText = message;
    toast.classList.add('show');

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3200);
}

/* --- 5. STAGGERED REVEAL ANIMATION --- */
function observeCommitteeCards() {
    const cards = document.querySelectorAll('.qaswa-comm-card');
    if ('IntersectionObserver' in window) {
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
    } else {
        cards.forEach(card => card.classList.add('show'));
    }
}
