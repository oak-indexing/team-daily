# Team Daily Wheel

Browser extension that adds a wheel of names to the
[Jira board](https://jira.corp.adobe.com/secure/RapidBoard.jspa?rapidView=25488) to pick the next speaker in the team daily.

On any Jira board page, a **🎡 Wheel** button appears in the bottom-right corner. It toggles a floating panel with
the wheel; drag the panel by its title bar and resize it from its bottom-right corner.

- The wheel has one entry per board quick filter, except the ones excluded in the settings.
- Click the wheel to spin it. The picked person's quick filter is selected on the board, and the other people's filters
  are cleared.
- **Remove** takes the picked person off the wheel for the current round. Reloading the board starts a new round.

## Settings

Right-click the extension icon and choose **Options** to edit the quick filters left out of the wheel (one name per
line). By default: Adam, Bugs, Only My Issues, Recently Updated.

## Install (Chrome, Edge, Brave)

1. Clone this repository.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Click **Load unpacked** and select the cloned folder.
4. Reload the Jira board.

After a `git pull`, click the reload icon of the extension on the extensions page.
