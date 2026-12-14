# Malayalam Offline Dictionary Extension

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
[![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-0D9488.svg)](https://developer.chrome.com/docs/extensions/mv3/intro/)

A lightweight, **100% offline** Google Chrome Extension (Manifest V3) that translates selected English words and phrases into Malayalam right on any webpage — with zero external API calls, zero tracking, and instant local lookup.

## Features

- **100% Offline Operation**: Bundles the full Olam English–Malayalam dictionary (`dictionary.json`, 58,856 entries / 200,611 definitions) locally inside the extension.
- **Right-Click Context Menu**: Highlight any English word or phrase, right-click, and select **Translate selection to മലയാളം**.
- **Smart Word Normalization**: Handles capitalization (`Apple` → `apple`), surrounding punctuation, possessives (`cat's`), and common English inflections (`-s`, `-es`, `-ies`, `-ves`, `-ed`, `-ied`, `-ing`, `-ying`, `-er`, `-est`, `-ly`) when an exact inflected form is not listed.
- **Clean Dark Floating Card**: Appears near your selected text (or in the top-right corner of the viewport as a fallback), displaying:
  - The selected English word (and matched root word badge when normalized)
  - Malayalam definitions grouped by part of speech
  - A close (`×`) button, outside-click auto-close, and `Esc` key dismissal

## Screenshots

### Floating Translation Popup
![Malayalam Offline Translator Popup Preview](screenshots/popup-preview.png)

### Chrome Extension Menu
![Chrome Extension Toolbar Menu](screenshots/extension-menu.png)

## Installation (Chrome Developer Mode)

1. **Download or clone this repository**:
   ```bash
   git clone https://github.com/cmwaseemyousef/malayalam-offline-dictionary-extension.git
   ```
   *(Or click **Code → Download ZIP** on GitHub and extract the folder.)*

2. **Open Chrome Extensions**:
   - Open Google Chrome and go to `chrome://extensions`.

3. **Enable Developer Mode**:
   - Toggle **Developer mode** ON in the top-right corner of the Extensions page.

4. **Load the Extension**:
   - Click **Load unpacked**.
   - Select the cloned/extracted `malayalam-offline-dictionary-extension` (or `Malayalam-Offline-Translator`) folder containing `manifest.json`.

5. **Start Translating**:
   - Open any webpage (refresh previously open tabs if needed).
   - Select an English word (e.g., `Apple`, `cats`, `coding`, `serendipity`), right-click, and choose **Translate selection to മലയാളം**.
   - Click anywhere outside the popup card, press `Esc`, or click `×` to close it.

> **Note:** Chrome blocks extensions from injecting content scripts into restricted browser pages such as `chrome://` URLs, the Chrome Web Store, and built-in PDF viewers. Test on standard `http://` or `https://` webpages.

## Project Structure

| File | Description |
| :--- | :--- |
| `manifest.json` | Chrome Extension Manifest V3 configuration |
| `background.js` | Service worker managing the context menu, dictionary loading, and word normalization |
| `content.js` | Injects, positions, and manages the floating translation card |
| `styles.css` | Isolated dark-theme styles for the popup card |
| `dictionary.json` | Pre-built JSON dictionary generated from `olam-enml.csv` |
| `build-dictionary.js` | Node.js script to regenerate `dictionary.json` from `olam-enml.csv` |
| `olam-enml.csv` | Source Olam English–Malayalam dictionary dataset |
| `LICENSE` | GNU General Public License v3.0 |

## Rebuilding `dictionary.json` (Optional)

`dictionary.json` is already included so the extension works immediately after cloning. If you modify `olam-enml.csv`, you can rebuild `dictionary.json` using Node.js:

```bash
node build-dictionary.js
```

## Roadmap / Future Enhancements

- [ ] **Keyboard Shortcut**: Trigger translation directly with a customizable shortcut (e.g. `Alt+M`) without opening the context menu.
- [ ] **Theme Switcher**: Optional light/dark/system-matched popup theme toggle.
- [ ] **Offline Audio Pronunciation**: Local speech synthesis (`speechSynthesis`) for English word pronunciation without external requests.
- [ ] **Toolbar Quick Search**: Click the extension icon to open a lightweight offline lookup box for typing words manually.
- [ ] **Custom Personal Wordlist**: Optional local-only bookmarking of favorite words using `chrome.storage.local`.

## Contributing

Contributions are welcome! Whether you want to add missing Malayalam meanings, improve word stemming, or enhance the popup UI, please read [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## Credits & Acknowledgments

- **Olam English–Malayalam Dictionary Dataset**: Dictionary data sourced from [`kiranps/English-Malayalam-Dictionary`](https://github.com/kiranps/English-Malayalam-Dictionary) (`olam-enml.csv`), derived from the open-source [Olam](https://olam.in) English–Malayalam dictionary project.

## License

This project is licensed under the **GNU General Public License v3.0** — see the [LICENSE](LICENSE) file for details.
