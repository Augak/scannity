<p align="center"><img src="docs/readme-banner.svg" alt="Scannity document scanner banner" width="100%"></p>

# Scannity

**Scan. Read. Create. Convert.**

An account-free, local-first document scanner and file workspace for mobile browsers and installable Android PWAs. Scannity is a web product today; native Android packaging is separate.

| At a glance | Details |
| --- | --- |
| Data | Scans stay in this browser profile; no Scannity account or upload |
| Camera | Requested only when scanning starts; use localhost or HTTPS |
| Setup | Static app; no build or package install required |
| Status | Installable PWA; not a signed native Android app |

## What you can do

### Capture and prepare documents
- Capture multi-page scans with the rear camera or import photos; rotate, remove, and reorder pages.
- Save scans locally in IndexedDB, with a localStorage fallback.
- Apply original, enhanced-colour, or black-and-white looks; use OpenCV.js edge detection and perspective correction as an assist.
- Export multi-page PDFs or print previews.
- Run English OCR on scanned images, download extracted text, or make a searchable PDF with an invisible text layer.
- Back up and restore scans; clear the app cache without deleting saved documents.

### Make and read codes
- Generate QR codes as SVG or PNG and create CODE128, EAN13, UPC, CODE39, and ITF barcodes.
- Scan codes from camera or image using Barcode Detection API, with ZXing fallback when needed. Decoded links are shown, not opened automatically.

### Read a range of files
PDF preview; DOCX text; XLS/XLSX sheets and CSV tables; PPTX slide text; TXT, Markdown, RTF, JSON, XML, SQL; safe HTML preview/source; and SQLite table/row preview. These are readers, not full-fidelity Office editors. Legacy DOC/PPT files are not supported here; convert them to DOCX/PPTX or PDF first.

## Privacy and offline use

Documents are processed in the browser and saved in the current browser profile. Scannity does not send scan contents to a Scannity server. Optional OCR, perspective-correction, and reading engines are fetched from public CDNs on first use; the service worker caches approved engines for repeat offline use where allowed. Browser storage can still be cleared by the OS or user; use **Settings → Backup scans** for important work. Do not open untrusted QR links.

## Run locally

Serve the repository root over localhost or HTTPS. Camera access needs a secure context. The PWA has no build step or package installation requirement.

## Tests

Run `npm test` for JavaScript syntax, product smoke checks, and IndexedDB/localStorage adapter tests. GitHub Actions runs them on pushes and pull requests.

## Deployment

The static app can be hosted from the repository root. GitHub Pages is configured in `.github/workflows/pages.yml`; Netlify can deploy the root without a build command. Hosts may apply their own limits.

## Current boundaries

Automatic crop is a one-tap assist; difficult images may need retaking. OCR targets English and scanned image pages; imported-PDF OCR is not included. External engines need an initial download before offline caching. Real Android testing is still needed for camera focus, flash, storage quotas, large files, low memory, accessibility, and install/update flows.

## Project

Scannity is independent product work by [Kastine Augak](https://augak.github.io/kastineaugak.github.io/). Visit the portfolio for project context, related products, research, and contact information.
