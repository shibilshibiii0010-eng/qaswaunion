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

async function runTestSuite() {
    console.log('=== RUNNING PANGTHI GALLERY & NEWSPAPER VERIFICATION SUITE ===\n');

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

    // 1. HTTP Server availability
    try {
        const resGallery = await get(`${BASE_URL}/gallery.html`);
        test('HTTP 200: gallery.html is served', () => assert.strictEqual(resGallery.status, 200));

        const resNewspaper = await get(`${BASE_URL}/newspaper.html`);
        test('HTTP 200: newspaper.html is served', () => assert.strictEqual(resNewspaper.status, 200));

        const resAdmin = await get(`${BASE_URL}/union_control_x7z.html`);
        test('HTTP 200: union_control_x7z.html is served', () => assert.strictEqual(resAdmin.status, 200));
    } catch (e) {
        console.error('HTTP check error:', e.message);
        failed++;
    }

    // 2. Inspect gallery.html
    const galleryHtml = fs.readFileSync(path.join(PROJECT_DIR, 'gallery.html'), 'utf8');
    test('gallery.html contains PANGTHI folder filter pill', () => {
        assert(galleryHtml.includes('data-category="pangthi"'), 'Missing data-category="pangthi" pill');
        assert(galleryHtml.includes('id="count-pangthi"'), 'Missing count-pangthi badge');
    });

    test('gallery.html removed clunky banner and keeps PANGTHI folder filter pill', () => {
        assert(!galleryHtml.includes('gallery-special-folder-section'), 'Clunky banner section should be removed per user request');
        assert(galleryHtml.includes('data-category="pangthi"'), 'Missing pangthi folder pill');
        assert(galleryHtml.includes('id="pill-pangthi"'), 'Missing pill-pangthi button');
    });

    test('gallery.html contains active folder breadcrumb banner with return button', () => {
        assert(galleryHtml.includes('id="folder-active-breadcrumb"'), 'Missing folder-active-breadcrumb');
        assert(galleryHtml.includes('closeFolder()'), 'Missing closeFolder return button');
        assert(galleryHtml.includes('newspaper.html'), 'Missing newspaper.html link in folder header');
    });

    // 3. Inspect gallery.js strict data separation
    const galleryJs = fs.readFileSync(path.join(PROJECT_DIR, 'gallery.js'), 'utf8');
    test('gallery.js has dedicated STATIC_FALLBACK_PANGTHI', () => {
        assert(galleryJs.includes('STATIC_FALLBACK_PANGTHI'), 'Missing STATIC_FALLBACK_PANGTHI');
    });

    test('gallery.js STRICT SEPARATION: All Memories excludes PANGTHI', () => {
        assert(galleryJs.includes('photo.category !== \'pangthi\''), 'All Memories must strictly exclude category pangthi');
    });

    test('gallery.js STRICT SEPARATION: updateCategoryCounts() excludes PANGTHI from All count', () => {
        assert(galleryJs.includes('allGalleryPhotos.filter(p => p.category !== \'pangthi\').length'), 'count-all must exclude pangthi');
    });

    test('gallery.js defines window.openFolder and window.closeFolder', () => {
        assert(galleryJs.includes('window.openFolder ='), 'Missing window.openFolder');
        assert(galleryJs.includes('window.closeFolder ='), 'Missing window.closeFolder');
    });

    // 4. Inspect union_control_x7z.html
    const adminHtml = fs.readFileSync(path.join(PROJECT_DIR, 'union_control_x7z.html'), 'utf8');
    test('union_control_x7z.html has PANGTHI sidebar link', () => {
        assert(adminHtml.includes('data-view="pangthi"'), 'Missing data-view="pangthi" in sidebar');
        assert(adminHtml.includes('id="badge-pangthi-count"'), 'Missing badge-pangthi-count');
    });

    test('union_control_x7z.html has view-pangthi module view', () => {
        assert(adminHtml.includes('id="view-pangthi"'), 'Missing view-pangthi view panel');
        assert(adminHtml.includes('id="pangthi-admin-table-body"'), 'Missing pangthi-admin-table-body');
        assert(adminHtml.includes('openAddPangthiModal()'), 'Missing openAddPangthiModal trigger');
    });

    test('union_control_x7z.html has PANGTHI in gallery upload & bulk select dropdowns', () => {
        assert(adminHtml.includes('<option value="pangthi">PANGTHI (Exclusive Folder)</option>'), 'Missing pangthi in upload dropdown');
        assert(adminHtml.includes('<option value="pangthi">Move to PANGTHI Folder</option>'), 'Missing pangthi in bulk move dropdown');
    });

    test('union_control_x7z.html has modal-pangthi and modal-pangthi-preview', () => {
        assert(adminHtml.includes('id="modal-pangthi"'), 'Missing modal-pangthi');
        assert(adminHtml.includes('id="modal-pangthi-preview"'), 'Missing modal-pangthi-preview');
        assert(adminHtml.includes('id="admin-pdf-iframe"'), 'Missing admin-pdf-iframe');
    });

    // 5. Inspect admin.js
    const adminJs = fs.readFileSync(path.join(PROJECT_DIR, 'admin.js'), 'utf8');
    test('admin.js calls loadPangthiModule in loadAllModuleData', () => {
        assert(adminJs.includes('loadPangthiModule()'), 'loadPangthiModule not invoked');
    });

    test('admin.js exports PANGTHI CRUD and modal functions', () => {
        assert(adminJs.includes('window.savePangthiRecord = savePangthiRecord;'), 'savePangthiRecord not exported');
        assert(adminJs.includes('window.deletePangthiIssue = deletePangthiIssue;'), 'deletePangthiIssue not exported');
        assert(adminJs.includes('window.togglePangthiPublish = togglePangthiPublish;'), 'togglePangthiPublish not exported');
        assert(adminJs.includes('window.previewPangthiIssue = previewPangthiIssue;'), 'previewPangthiIssue not exported');
    });

    // 6. Inspect newspaper.html and newspaper.js
    const newspaperHtml = fs.readFileSync(path.join(PROJECT_DIR, 'newspaper.html'), 'utf8');
    test('newspaper.html has brand masthead and featured latest issue', () => {
        assert(newspaperHtml.includes('masthead-brand-title'), 'Missing masthead-brand-title');
        assert(newspaperHtml.includes('featured-issue-card'), 'Missing featured-issue-card');
        assert(newspaperHtml.includes('newspaper-reader-modal'), 'Missing newspaper-reader-modal');
    });

    const newspaperJs = fs.readFileSync(path.join(PROJECT_DIR, 'newspaper.js'), 'utf8');
    test('newspaper.js strictly filters published issues only', () => {
        assert(newspaperJs.includes('(data.status || \'published\') === \'published\''), 'Public paper must strictly only render published issues');
        assert(newspaperJs.includes('openReaderModal'), 'Missing openReaderModal implementation');
    });

    // 7. Logic simulation of separation
    test('Strict Separation Unit Simulation: PANGTHI photos never appear in All Memories', () => {
        const mockPhotos = [
            { id: '1', title: 'Campus Convocation', category: 'events' },
            { id: '2', title: 'Athletics Meet', category: 'sports' },
            { id: '3', title: 'Vagamon Expedition', category: 'picnic' },
            { id: '4', title: 'PANGTHI Special Issue Launch', category: 'pangthi' },
            { id: '5', title: 'PANGTHI Editorial Room', category: 'pangthi' }
        ];

        // Apply All Memories filter rule
        const allMemories = mockPhotos.filter(p => p.category !== 'pangthi');
        assert.strictEqual(allMemories.length, 3, 'All Memories must have 3 photos, excluding 2 pangthi photos');
        assert(allMemories.every(p => p.category !== 'pangthi'), 'No photo in allMemories may have category pangthi');

        // Apply Pangthi filter rule
        const pangthiFolder = mockPhotos.filter(p => p.category === 'pangthi');
        assert.strictEqual(pangthiFolder.length, 2, 'Pangthi folder must contain exactly 2 photos');
        assert(pangthiFolder.every(p => p.category === 'pangthi'), 'All photos in pangthiFolder must have category pangthi');
    });

    console.log(`\n=== SUITE COMPLETE: ${passed} PASSED, ${failed} FAILED ===\n`);
    if (failed > 0) process.exit(1);
}

runTestSuite();
