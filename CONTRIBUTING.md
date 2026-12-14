# Contributing to Malayalam Offline Dictionary Extension

Thank you for your interest in improving **Malayalam Offline Dictionary Extension**! Contributions—whether adding missing Malayalam words, improving English stem normalization, refining the UI, or reporting bugs—are warmly welcomed.

## Getting Started

1. **Fork the repository** on GitHub and clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/malayalam-offline-dictionary-extension.git
   cd malayalam-offline-dictionary-extension
   ```
2. **Create a feature branch**:
   ```bash
   git checkout -b feat/your-change-name
   ```

## How You Can Contribute

### 1. Adding or Fixing Dictionary Entries
The extension uses `olam-enml.csv` as its source dataset and compiles it into `dictionary.json`.

1. Open `olam-enml.csv` (tab-separated columns: `id`, `english_word`, `part_of_speech`, `malayalam_definition`).
2. Add or edit entries using accurate Malayalam Unicode spelling (preserving zero-width joiners where required).
3. Rebuild `dictionary.json` using Node.js:
   ```bash
   node build-dictionary.js
   ```
4. Verify that both `olam-enml.csv` and the updated `dictionary.json` are valid and reflect your changes.

### 2. Improving Word Normalization or UI
- **`background.js`**: Context menu registration, offline dictionary loading, and English stem/suffix normalization (`generateStemCandidates`, `lookupTranslation`).
- **`content.js` & `styles.css`**: Floating popup rendering, viewport positioning, accessibility, and styling.
- **Strict Offline & Security Rules**:
  - Do **not** introduce any external API calls, network requests, CDNs, or analytics.
  - Always render user-selected text and dictionary strings via `textContent` (never `innerHTML`).
  - Keep `manifest.json` permissions strictly minimal.

## Testing Locally in Chrome

1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select your local repository folder.
4. After editing files:
   - Click the **Reload** icon on the extension card in `chrome://extensions`.
   - Refresh your test webpage and highlight an English word → right-click → **Translate selection to മലയാളം**.
5. Check syntax before committing:
   ```bash
   node --check background.js
   node --check content.js
   node --check build-dictionary.js
   ```

## Submitting a Pull Request

1. Keep your changes focused and clean.
2. Commit your changes with a clear, descriptive commit message:
   ```bash
   git commit -m "Describe your change clearly"
   ```
3. Push your branch to your fork and open a **Pull Request** against `main`, describing what you changed and how you tested it.

## License

By contributing, you agree that your contributions will be licensed under the **GNU General Public License v3.0 (GPL-3.0)**—see [LICENSE](LICENSE).
