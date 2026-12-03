# Team Daily Wheel

Browser extension that adds a wheel of names to the
[Jira board](https://jira.corp.adobe.com/secure/RapidBoard.jspa?rapidView=25488) to pick the next speaker in the team daily.

On any Jira board page, the wheel sits at the bottom of the left sidebar. When the sidebar is collapsed, it shows as a
🎡 icon like the other sidebar items; clicking it expands the sidebar.

- The wheel has one entry per board quick filter, except the ones excluded in the settings.
- Click the wheel to spin it. The picked person's quick filter is selected on the board, and the other people's filters
  are cleared.
- **Remove** takes the picked person off the wheel for the current round. Reloading the board starts a new round.

## Settings

Open the extension's options (Chrome: **Details → Extension options**; Firefox: `about:addons` → the extension →
**Preferences**) to edit the quick filters left out of the wheel (one name per
line). By default: Adam, Bugs, Only My Issues, Recently Updated.

## Install

Download the package from the [Releases](https://github.com/oak-indexing/team-daily/releases) page: the latest
`vX.Y.Z` release, or the **snapshot** pre-release for the latest build of `main`.

**Firefox:** the package is not signed by Mozilla, so Firefox only loads it as a temporary add-on, removed when
Firefox restarts:

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and select the downloaded `team-daily-wheel-…-firefox.xpi`.

**Chrome, Edge, Brave:**

1. Unzip `team-daily-wheel-…-chrome.zip` into a folder you keep.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and select that folder.

To update, unzip the new package into the same folder and click the reload icon of the extension.

Reload the Jira board after installing or updating.

## Packaging

The [Package](.github/workflows/package.yml) workflow builds both packages:

- every push to `main` replaces the **snapshot** pre-release; its files are named after the build time in UTC
  (e.g. `team-daily-wheel-snapshot-20261203T154859Z-chrome.zip`);
- pushing a `vX.Y.Z` tag creates the release `vX.Y.Z`, with files named `team-daily-wheel-X.Y.Z-…` and version `X.Y.Z`.

Browsers require a numeric version inside the package: a snapshot carries the last release plus the build number
(e.g. `2.0.0.45`), so each one is newer than the previous; before the first release, the version in `manifest.json`
is used as the base.

## Development

Load the repository folder itself: in Chrome with **Load unpacked**, in Firefox with **Load Temporary Add-on…** in
`about:debugging#/runtime/this-firefox` (select `manifest.json`; Firefox removes it on restart).
