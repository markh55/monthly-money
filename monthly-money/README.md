# Monthly Money

A mobile-first personal tracker for monthly income, outgoings and remaining disposable income. Starts blank; no example financial data is included.

## Publish free on GitHub Pages

1. Extract the ZIP.
2. On GitHub, create a repository named `monthly-money`. Select **Public** if you use GitHub Free (private repositories require an eligible paid plan to publish through Pages). Do not put personal financial data or backups in the repo.
3. In the new repository choose **upload an existing file** (or **Add file → Upload files**). Upload the contents of the extracted `monthly-money` folder, including its `icons` folder. The `index.html` file must be at the root of the repository, not inside another folder. If the hidden `.nojekyll` file is not visible, it is not required for this project.
4. Commit the files to the default branch (usually `main`).
5. Go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/(root)`, and click **Save**.
6. Wait for publication and open the URL displayed on the Pages settings screen, typically `https://YOUR-USERNAME.github.io/monthly-money/`.

No npm install, build command, database, tokens or credentials are required. The app uses plain HTML, CSS and JavaScript to simplify hosting.

## Install on your phone

- iPhone: open the published URL in Safari, tap Share, choose Add to Home Screen, then Add.
- Android: open the URL in Chrome, open the browser menu and choose Install app or Add to Home screen.

## Using the tracker

- Add income or an outgoing in the appropriate month. Choose every month for regular salaries, bills or savings, and one-off for occasional items.
- The dashboard subtracts all outgoings (including savings contributions) from all income. It shows planned disposable income, not an actual bank balance.
- Use the month arrows or month heading to navigate. Tap any entry to edit or delete it. Monthly entries can be changed for the selected month only or from that month onward. Past months are preserved. Payment days 29–31 are displayed as the last day in shorter months.
- The history tab shows the selected month and previous 11 months.
- Use Settings (gear icon) to download or restore a JSON backup. Restoring replaces existing entries. Keep backups private: they are not encrypted.
- The first visit needs an internet connection; the installed web app caches its files for offline use.

## Privacy and limitations

The website's code is public when hosted on ordinary GitHub Pages. Your entries are stored in localStorage on your device, not sent to GitHub or another server. They are not encrypted or protected by a separate login; anyone who can access your unlocked browser profile could see them. Clearing browser/site data, reinstalling a browser, or changing the hosting address can remove or make your data inaccessible. Data does not automatically sync between browsers or devices. Back up regularly and restore on your new device when needed. On iPhone, install the app first, then enter your data in the installed app, since Safari and home screen app storage may be separate.
