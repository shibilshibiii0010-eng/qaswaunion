# QASWA — Institutional College Union Digital Platform 2.0

An institutional-grade, full-stack digital ecosystem for the **QASWA Official College Class Union**. Built with Oxford/Cambridge-level design principles, serverless cloud database synchronization, intelligent client-side WebP image processing, and a comprehensive 13-module Content Management Portal.

---

## 🏛️ Ecosystem Overview

- **Public Production Portal:** `https://qaswaunion.vercel.app/`
- **Official Administration Portal:** `https://qaswaunion.vercel.app/union_control_x7z.html`
- **Class Union Identity:** 27 Verified Collegiate Members • 6 Consecutive Executive Tenures (2021 – 2027) • Malappuram & Palakkad, Kerala
- **Official Social Channel:** [@qaswa_union_](https://www.instagram.com/qaswa_union_/)

---

## 🚀 Key Architectural Modules

### 1. Premium Visual Identity
- **Palette:** Oxford Navy (`#0A1224`), Royal Midnight (`#101D35`), Institutional Gold (`#C6A15B`), Union Emerald (`#087A65`), Crisp Slate (`#E2E8F0`).
- **Typography:** Display headlines in `'Outfit'`, body copy in `'Plus Jakarta Sans'`, data and tags in `'JetBrains Mono'`.
- **Responsive Layout:** 100% responsive across mobile phones, tablets, laptops, and ultra-wide displays.

### 2. Advanced Homepage (`index.html`)
- **Live Announcement Ticker:** Real-time dispatch feed synchronized directly with Firestore bulletins.
- **Animated Numerical Statistics:** 27 Registered Class Members, 6+ Executive Cabinets, 50+ Union Initiatives, 1000+ Preserved Memories.
- **Dynamic Event Countdown:** Live days/hours/minutes/seconds countdown linked to the upcoming featured event.
- **Featured Executive Cabinet:** Highlight of the incumbent 2026–2027 leadership.
- **Living Visual Archive Teaser:** Immediate preview of recent photo dispatches with quick lightbox triggers.

### 3. Intelligent Media Processing Engine (`image-processor.js` & `gallery.html`)
- **Client-Side Compression:** HTML5 Canvas-based automatic downsampling preserving crisp quality while reducing file size by up to 80%.
- **WebP Conversion:** Generates `.webp` images where supported with graceful `.jpg` fallbacks.
- **Batch Drag & Drop:** Multi-file drag-and-drop zone with individual file progress bars, overall batch progress, and duplicate detection.
- **Interactive Fullscreen Lightbox:** Fullscreen overlay with keyboard navigation (`←`, `→`, `Esc`), mobile swipe gestures, zoom, download button, and shareable link generation.
- **Taxonomy Filtering & Search:** Category pills (`All`, `Events`, `Picnic`, `Meetings`, `Celebrations`, `Sports`) with real-time text query.

### 4. Verified Members Directory (`members.html`)
- **27 Verified Class Members:** All 27 original class members preserved with their authentic portrait photographs (`459.JPG` through `524.JPG`), roll numbers, and district badges.
- **Instant Search & Filtering:** Filter members by name, roll number, or district (`Malappuram`, `Palakkad`, `Executive Cabinet`).
- **Live Sync:** Newly approved or edited members via Admin appear instantly on the public roster.

### 5. Core Committee & Historical Cabinets (`committee.html`)
- **Incumbent 2026–2027 Cabinet:** Real-time Firestore synchronization for active leadership.
- **Historical Cabinets (2021 – 2026):** Full verified archives of past Presidents, Secretaries, Vice Presidents, and Treasurers.
- **Tenure Filter Bar:** Switch between individual academic years or view the full institutional legacy.

### 6. Official Feedback & Join Union Portals (`feedback.html` & `join.html`)
- **Feedback Desk:** Submits directly to Firestore `feedback` collection with Formspree redundancy and honeypot spam protection.
- **Union Application:** Comprehensive membership petition with roll number, department, semester, and skills. Validates against duplicate submissions.

### 7. Ultimate Administration Portal (`union_control_x7z.html`)
Preserving the official URL `/union_control_x7z.html`, upgraded to a SaaS-grade dashboard with 13 functional modules:
1. **Overview:** Metric cards, operational quick actions, storage gauge, and live audit timeline.
2. **Members Management:** Full CRUD for class members with portrait photo compression.
3. **Committee Management:** Appoint, reorder, and update executive officers live.
4. **Gallery Management:** Drag-and-drop batch uploader, bulk select, bulk categorize, and bulk delete.
5. **Event Management:** Schedule events, link posters, toggle homepage featured countdown.
6. **Announcement Management:** Publish bulletins, set priority, pin to homepage ticker.
7. **Official Notices:** Issue circular numbers, academic schedules, and welfare charters.
8. **Feedback Inbox:** Review student submissions, toggle read/unread status, and reply via email.
9. **Join Requests:** Review student applications, approve into verified roster or reject.
10. **Category Management:** Taxonomy control for gallery and events.
11. **Website Settings:** Live customization of homepage headline, subtitle, ticker, and contacts.
12. **Activity Logs:** Audit trail recording logins, member edits, and deletions with timestamps.
13. **Security Settings:** SHA-256 hashed passphrase updates, session invalidation, and brute-force lockout status.
- **Database Backup:** Single-click export of the entire database into a standalone `.json` file.

---

## 🔒 Security Architecture
- **Cryptographic Passcode Verification:** Salted SHA-256 hash comparison (`QASWA_SECURE_SALT_2026`).
- **Brute-Force Lockout:** Maximum 5 failed attempts locks authentication for 15 minutes with live countdown.
- **Session Management:** Cryptographic session token with 3-hour expiration stored in `sessionStorage`.
- **Input Sanitization:** Multi-character HTML escaping preventing cross-site scripting (XSS).
- **Spam Mitigation:** Invisible honeypot inputs silently neutralizing automated spam bots.

---

## 🗄️ Database & Storage Endpoints
- **Cloud Database:** Google Firebase Cloud Firestore (`qaswa-union-91a81`)
- **Collections:** `members`, `committee`, `gallery`, `events`, `announcements`, `notices`, `feedback`, `join_requests`, `settings`, `activity_logs`
- **Image CDN & Storage:** ImgBB API Gateway (`42826054205509ec256ecd28a83836f1`)
- **Email Redundancy:** Formspree (`https://formspree.io/f/maqynjqe`)

---

## 📦 Deployment Instructions (Vercel)

Deploying to Vercel is seamless since this is a static, high-performance web application:

1. Push or upload the `qaswa` directory to your GitHub / GitLab repository.
2. Link the repository to your Vercel account.
3. Vercel automatically deploys all static assets, HTML pages, and stylesheets.
4. Ensure `/union_control_x7z.html` remains the private admin entrance.
