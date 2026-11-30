# Open C/S Lab

This is the first local release: 11 C# lessons for Weeks 1–3. It has not been published to a student-facing web address yet.

## On your Windows laptop

1. Extract the complete production ZIP into one folder.
2. Double-click **Start-CS-Lab.cmd**. It opens your default browser automatically after the app is ready. If C/S Lab is already running, it opens the existing preview instead of starting another server.
3. If the browser does not open automatically, open **http://127.0.0.1:4180/** manually. Keep the launcher’s server window open while using the local preview. If startup fails, the window stays open with the error message.
4. Select **Offline setup** / **Ready offline**, then wait for **Weeks 1–3 ready for offline use**.
5. Use your browser’s Install app option if available. You can also use C/S Lab in a normal browser tab.
6. Connect your projector by HDMI. Use **Focus view** and **Lesson size** to make the materials readable.

The launcher needs Node.js for the local preview and also recognizes the Node runtime bundled with Codex on this computer. Students accessing the future hosted app will not need Node.js.

Do not open `dist/index.html` directly. The app needs the local preview address or a published HTTPS address.

## During teaching

Choose a topic → explain the idea → ask for a prediction → use the activity → discuss the highlighted C# and result.

After the first successful download, cached lessons work without internet. Internet is needed again for new updates, missing-file repairs, and external reference websites. Progress belongs to this browser profile; export backups from Device & offline settings.

## Before sharing with students

Select hosting under your or your school’s control, publish the complete `dist` folder to a stable HTTPS address, and verify installation/offline use there. The `127.0.0.1` preview address only works on the computer running it; it is not a link students can use from their devices.

See README.md for development, content maintenance, hosting, backups, and updates.
