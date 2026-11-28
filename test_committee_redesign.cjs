const http = require('http');
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const BASE_URL = 'http://127.0.0.1:8097';
const PROJECT_DIR = 'C:/Users/User/.gemini/antigravity/scratch/qaswa';

function get(url) {
    return new Promise((resolve, reject) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data }));
        }).on('error', reject);
    });
}

async function runCommitteeTestSuite() {
    console.log('=== RUNNING QASWA COMMITTEE REDESIGN VERIFICATION SUITE ===\n');
    let passed = 0;
    let failed = 0;

    function test(name, fn) {
        try {
            fn();
            console.log(`[PASS] ${name}`);
            passed++;
        } catch (e) {
            console.error(`[FAIL] ${name}: ${e.message}`);
            failed++;
        }
    }

    // 1. HTTP Server Check
    try {
        const resCommittee = await get(`${BASE_URL}/committee.html`);
        test('HTTP 200: committee.html is served', () => assert.strictEqual(resCommittee.status, 200));
    } catch (e) {
        console.error('HTTP check error:', e.message);
        failed++;
    }

    // 2. Inspect committee.html
    const commHtml = fs.readFileSync(path.join(PROJECT_DIR, 'committee.html'), 'utf8');

    test('committee.html contains DEMOCRATIC STUDENT LEADERSHIP badge', () => {
        assert(commHtml.includes('DEMOCRATIC STUDENT LEADERSHIP'), 'Missing DEMOCRATIC STUDENT LEADERSHIP badge');
    });

    test('committee.html contains styled QASWA Committee title', () => {
        assert(commHtml.includes('class="title-qaswa"'), 'Missing title-qaswa');
        assert(commHtml.includes('class="title-committee"'), 'Missing title-committee');
    });

    test('committee.html has search pill and all 7 tenure filter buttons', () => {
        assert(commHtml.includes('id="comm-search"'), 'Missing search input');
        assert(commHtml.includes('data-tenure="all"'), 'Missing All Tenures button');
        assert(commHtml.includes('data-tenure="2026-2027"'), 'Missing 2026-2027 button');
        assert(commHtml.includes('data-tenure="2025-2026"'), 'Missing 2025-2026 button');
        assert(commHtml.includes('data-tenure="2024-2025"'), 'Missing 2024-2025 button');
        assert(commHtml.includes('data-tenure="2023-2024"'), 'Missing 2023-2024 button');
        assert(commHtml.includes('data-tenure="2022-2023"'), 'Missing 2022-2023 button');
        assert(commHtml.includes('data-tenure="2021-2022"'), 'Missing 2021-2022 button');
    });

    test('committee.html has EXECUTIVE CABINET 2026 – 2027 (INCUMBENT) header', () => {
        assert(commHtml.includes('EXECUTIVE CABINET 2026 – 2027 (INCUMBENT)'), 'Missing incumbent header');
        assert(commHtml.includes('id="committee-container"'), 'Missing committee-container for live sync');
    });

    test('committee.html preserves original member photographs across all tenures', () => {
        const expectedPhotos = [
            '490.JPG', '511.JPG', '497.JPG', '496.JPG',
            '514.JPG', '484.JPG', '495.JPG', '504.JPG',
            '505.JPG', '483.JPG', '489.JPG', '513.JPG'
        ];
        expectedPhotos.forEach(photo => {
            assert(commHtml.includes(photo), `Missing original photograph ${photo}`);
            const filePath = path.join(PROJECT_DIR, photo);
            assert(fs.existsSync(filePath), `Photograph file does not exist on disk: ${photo}`);
        });
    });

    test('committee.html includes email & copy action buttons and toast notification', () => {
        assert(commHtml.includes('class="comm-action-btn email-btn"'), 'Missing email action button');
        assert(commHtml.includes('class="comm-action-btn copy-btn"'), 'Missing copy action button');
        assert(commHtml.includes('id="commToast"'), 'Missing commToast notification');
    });

    // 3. Inspect committee.css
    const commCss = fs.readFileSync(path.join(PROJECT_DIR, 'committee.css'), 'utf8');

    test('committee.css has campus background with blur overlay and greenery accents', () => {
        assert(commCss.includes('qaswa-committee-directory-section'), 'Missing section wrapper');
        assert(commCss.includes('committee-bg-overlay'), 'Missing bg overlay');
        assert(commCss.includes('backdrop-filter: blur(14px)'), 'Missing blur 14px');
        assert(commCss.includes('committee-greenery-accent'), 'Missing greenery accent');
        assert(commCss.includes('sfadc_college_campus.jpg'), 'Missing sfadc_college_campus.jpg in background');
    });

    test('committee.css defines 5-column responsive grid and profile cards', () => {
        assert(commCss.includes('grid-template-columns: repeat(5, 1fr)'), 'Missing 5-column grid');
        assert(commCss.includes('qaswa-comm-card'), 'Missing qaswa-comm-card');
        assert(commCss.includes('comm-photo-wrap'), 'Missing comm-photo-wrap');
        assert(commCss.includes('border: 3px solid #D4A337'), 'Missing golden circular border');
    });

    test('committee.css uses emerald and gold palette', () => {
        assert(commCss.includes('#163E32'), 'Missing emerald green #163E32');
        assert(commCss.includes('#C6932B'), 'Missing warm gold #C6932B');
    });

    // 4. Inspect committee.js
    const commJs = fs.readFileSync(path.join(PROJECT_DIR, 'committee.js'), 'utf8');

    test('committee.js connects to Firestore committee collection', () => {
        assert(commJs.includes('collection(\'committee\')'), 'Missing Firestore collection committee connection');
    });

    test('committee.js defines copyCommitteeDetails with clipboard API', () => {
        assert(commJs.includes('window.copyCommitteeDetails ='), 'Missing window.copyCommitteeDetails');
        assert(commJs.includes('navigator.clipboard'), 'Missing clipboard API');
    });

    test('committee.js implements search and tenure filtering logic', () => {
        assert(commJs.includes('initCommitteeSearch'), 'Missing search init');
        assert(commJs.includes('initTenureFilters'), 'Missing tenure filters init');
    });

    // 5. Verify other pages remain intact
    test('Scope constraint check: Members, Coordinators, Gallery, Newspaper intact', () => {
        assert(fs.existsSync(path.join(PROJECT_DIR, 'members.html')), 'members.html missing');
        assert(fs.existsSync(path.join(PROJECT_DIR, 'coordinators.html')), 'coordinators.html missing');
        assert(fs.existsSync(path.join(PROJECT_DIR, 'gallery.html')), 'gallery.html missing');
        assert(fs.existsSync(path.join(PROJECT_DIR, 'newspaper.html')), 'newspaper.html missing');
        assert(fs.existsSync(path.join(PROJECT_DIR, 'index.html')), 'index.html missing');
    });

    console.log(`\n=== SUITE COMPLETE: ${passed} PASSED, ${failed} FAILED ===\n`);
    if (failed > 0) process.exit(1);
}

runCommitteeTestSuite();
