<div align="center">

# ArcX-Assistant

!Version
!License
!Platform

> A privacy-focused Chrome Extension designed to enhance your experience on the Arc Community platform.

</div>

It automatically tracks the articles and videos you have consumed and visually dims them on the community grid, ensuring you do not lose your place or click the same content twice.

## Features

* **Smart 10-Second Tracking**: Actively tracks your reading/watch time. Content is only marked as "watched" after you've spent at least 10 continuous seconds on the page.
* **Precision Grid Fading**: Automatically dims previously consumed content on the homepage and feeds, while keeping the article you are actively reading fully visible.
* **Multi-Tab Sync**: Watched items seamlessly synchronize across multiple open tabs in real-time.
* **Privacy First**: 100% of your data is stored locally in your browser using Chrome's local storage. No external databases, no trackers, and no data collection.
* **Minimalist UI**: Features a clean dark-mode popup menu to easily manage and clear your watched history with a single click.
* **Hidden Features**: Includes undocumented developer commands.

## Installation

Since this extension is not yet on the Chrome Web Store, you can install it directly via Chrome's "Developer Mode":

1. Download or clone this repository to your computer.
2. Open Google Chrome and navigate to `chrome://extensions/`.
3. Toggle **Developer mode** ON in the top right corner.
4. Click the **Load unpacked** button in the top left.
5. Select the folder containing the `manifest.json` file.
6. *(Optional)* Click the puzzle piece icon in Chrome's toolbar and pin **ArcX-Assistant** for easy access!

## Usage

1. Browse Arc Community as usual.
2. Click on any video or article and stay on the page for at least **10 seconds**.
3. Return to the home feed—the item you just watched will now be visually dimmed.
4. To reset your progress, click the ArcX-Assistant extension icon in your toolbar and select **Clear Watched History**.

## Technologies Used

* **JavaScript (ES6+)**: Core logic, DOM manipulation, and dynamic URL parsing.
* **Chrome Extension API**: Utilizes Manifest V3, `chrome.storage.local`, and cross-script message passing.
* **CSS3**: Smooth fading transitions and keyframe animations.

## Contributing

Contributions, issues, and feature requests are welcome. Feel free to check the issues page or submit a pull request if you would like to improve the extension.

## License

This project is open-source and available under the MIT License.

## Creator

Created by @KryptosOx.

---

*Note: This is an unofficial community extension and is not affiliated with or endorsed by Arc.*