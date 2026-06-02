// content.js - Simplified Profile Scraper

let watchedUrls = new Map(); // Use a Map to store slug -> fullUrl
let consumptionTimer = null;
const REQUIRED_TIME_MS = 10000; // 10 seconds

// Helper to dynamically identify all valid content URLs without hardcoding 'videos' or 'articles'
const isContentUrl = (url) => {
    try {
        const u = new URL(url, window.location.origin);
        const parts = u.pathname.split('/').filter(Boolean);
        
        // It's not content if it's the root path.
        if (parts.length === 0) return false;
        
        // It's not content if any part of the URL contains structural/menu keywords.
        const excludedKeywords = ['tags', 'categories', 'contributors', 'profile', 'search', 'settings', 'about', 'login', 'auth', 'legal', 'privacy'];
        if (parts.some(part => excludedKeywords.includes(part.toLowerCase()))) {
            return false;
        }
        
        // It's not content if it's literally just the homepage.
        if (parts.length === 1 && parts[0].toLowerCase() === 'home') {
            return false;
        }
        
        // It's not content if it's a pagination link or similar.
        if (u.search.includes('page=') || u.search.includes('sort=')) {
            return false;
        }

        // By this point, it's highly likely to be a content link.
        return true;
    } catch(e) {
        return false;
    }
};

function normalizeUrl(urlString) {
    try {
        const u = new URL(urlString, window.location.origin);
        // Extract the unique slug at the end of the path for bulletproof matching
        const parts = u.pathname.split('/').filter(Boolean);
        if (parts.length > 0) {
            return parts[parts.length - 1].toLowerCase();
        }
        return u.origin + u.pathname;
    } catch(e) {
        return urlString;
    }
}

async function loadCachedData() {
    try {
        const result = await chrome.storage.local.get(["arc_watched_items"]);
        if (result.arc_watched_items && result.arc_watched_items.length > 0) {
            // Populate the Map from the stored array of objects
            result.arc_watched_items.forEach(item => {
                watchedUrls.set(item.slug, item.fullUrl);
            });
            console.log(`[ArcX-Assistant] ⚡ Loaded ${watchedUrls.size} items from cache! Applying instantly.`);
            applyTicksToGrid();
        }
    } catch (e) {
        console.error("[ArcX-Assistant] Cache load error:", e);
    }
}

function trackCurrentPage() {
    // Clear any existing timer if the user navigates to a new page
    if (consumptionTimer) clearTimeout(consumptionTimer);
    
    const currentUrl = window.location.href;
    if (isContentUrl(currentUrl)) {
        const cleanUrl = normalizeUrl(currentUrl);
        if (!watchedUrls.has(cleanUrl)) {
            console.log(`[ArcX-Assistant] ⏳ Tracking started. Waiting 10 seconds...`);
            consumptionTimer = setTimeout(async () => {
                try {
                    // Fetch the absolute latest state from storage to prevent tab-overwriting
                    const result = await chrome.storage.local.get(["arc_watched_items"]);
                    const items = result.arc_watched_items || [];
                    
                    if (!items.some(i => i.slug === cleanUrl)) {
                        items.push({ slug: cleanUrl, fullUrl: currentUrl });
                        await chrome.storage.local.set({ "arc_watched_items": items });
                        console.log(`[ArcX-Assistant] ✅ 10 seconds met! Asset securely cached: ${cleanUrl}`);
                    }
                } catch (err) {
                    console.error("[ArcX-Assistant] Storage save error:", err);
                }
            }, REQUIRED_TIME_MS);
        }
    }
}

function applyTicksToGrid() {
    if (watchedUrls.size === 0) return;
    
    let newFades = 0;
    const currentCleanUrl = normalizeUrl(window.location.href);
    const gridLinks = document.querySelectorAll("a");
    gridLinks.forEach(link => {
        // STRICT FIX: Ignore any links inside navigation bars, headers, footers, or sidebars
        if (link.closest('nav, header, aside, footer, [role="navigation"], [role="banner"], [role="contentinfo"]')) return;

        // Only target actual content links on the grid
        if (!isContentUrl(link.href)) return;
        
        const cleanUrl = normalizeUrl(link.href);
        
        // CRITICAL FIX: Never fade the article or video you are actively reading!
        if (cleanUrl === currentCleanUrl) return;

        // Match by unique slug for maximum accuracy!
        if (watchedUrls.has(cleanUrl)) {
            // Use :has() to find the most specific article container, avoiding parent wrappers.
            let cardContainer = link.closest('article:not(:has(article))');

            if (!cardContainer) {
                // If it isn't explicitly an <article>, strictly fade ONLY the exact link itself.
                cardContainer = link;
            }
            
            if (!cardContainer.classList.contains("arc-watched-dimmed")) {
                cardContainer.classList.add("arc-watched-dimmed");
                cardContainer.style.opacity = "0.6";
                cardContainer.style.transition = "opacity 0.3s ease";
                cardContainer.style.position = "relative";
                newFades++;
            }
        }
    });
    
    if (newFades > 0) {
        console.log(`[ArcX-Assistant] 🎨 Faded ${newFades} new items on the grid!`);
    }
}

// Initialize Extension: Load cache instantly, then sync in background
(async () => {
    await loadCachedData();
    
    trackCurrentPage();
})();

// Keep multiple tabs perfectly in sync to prevent data loss
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local' && changes.arc_watched_items) {
        const newItems = changes.arc_watched_items.newValue || [];
        newItems.forEach(item => watchedUrls.set(item.slug, item.fullUrl));
        applyTicksToGrid();
    }
});

// Re-apply ticks when the user scrolls down and loads more grid items
let debounceTimer;
let previousUrl = window.location.href;
const observer = new MutationObserver(() => {
    // Check for SPA navigation
    if (window.location.href !== previousUrl) {
        previousUrl = window.location.href;
        
        trackCurrentPage(); // Start tracking if the new page is a content page
    }

    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        applyTicksToGrid();
    }, 500);
});
observer.observe(document.body, { childList: true, subtree: true });

// Listen for a message from the popup to clear history
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "CLEAR_HISTORY") {
        // Clear the in-memory map
        watchedUrls.clear();
        // Un-fade all dimmed cards on the page
        document.querySelectorAll(".arc-watched-dimmed").forEach(el => {
            el.classList.remove("arc-watched-dimmed");
            el.style.opacity = "1";
        });
        console.log("[ArcX-Assistant] 🔄 History cleared and UI reset.");
    }
});

// --- EASTER EGG: "ARC" Secret Code ---
let secretCode = ['a', 'r', 'c'];
let secretPosition = 0;

document.addEventListener('keydown', (e) => {
    // Ignore keypresses inside search bars or comment boxes to prevent accidental triggers
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
        return;
    }

    if (e.key.toLowerCase() === secretCode[secretPosition]) {
        secretPosition++;
        if (secretPosition === secretCode.length) {
            activatePartyMode();
            secretPosition = 0;
        }
    } else {
        secretPosition = 0;
    }
});

function activatePartyMode() {
    console.log("[ArcX-Assistant] 🎉 PARTY MODE ACTIVATED!");
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes rainbowParty {
            0% { filter: hue-rotate(0deg); opacity: 1; transform: scale(1.03); }
            100% { filter: hue-rotate(360deg); opacity: 1; transform: scale(1.03); }
        }
        .arc-watched-dimmed {
            animation: rainbowParty 2s linear infinite !important;
            box-shadow: 0 0 20px #4df3a3 !important;
            border: 2px solid #4df3a3 !important;
            border-radius: 12px !important;
            z-index: 999 !important;
        }
    `;
    document.head.appendChild(style);
}
