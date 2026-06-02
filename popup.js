document.addEventListener("DOMContentLoaded", () => {
    const resetButton = document.getElementById("reset-button");

    resetButton.addEventListener("click", () => {
        // Clear the data from Chrome's storage
        chrome.storage.local.remove("arc_watched_items", () => {
            // Send a message to the active content script to update its UI
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { action: "CLEAR_HISTORY" });
            });
            // Close the popup
            window.close();
        });
    });
});