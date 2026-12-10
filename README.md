# Lesson Lens (prototype)

A phone/tablet web app for timing what happens in a lesson.

- **Five ways to observe** (pros and cons shown on the start screen): record video, record audio only, teacher tags their own lesson, colleague tags live (no recording), or code an existing video/audio file.
- **Timed buttons** (one at a time): whole-class explanation, modelling, questioning, independent practice, pair/group work, transitions, behaviour management.
- **Counted buttons**: check for understanding (CFU), cold call, mini-whiteboards, praise, individual feedback.
- **Code on playback**: watch the recording (or any video file) and add or fix taps against the video time.
- **Results**: teacher talk %, time per activity, a lesson timeline, counts and rate per hour, CSV export.
- **Compare**: tick two or more lessons to compare teacher talk, time split and events per hour.
- **Settings**: rename/add/remove buttons, choose which activities count as teacher talk.

## Privacy
Everything (data and video) is stored only in the browser on the device (IndexedDB). Nothing is uploaded.
Clearing the browser's site data deletes it, so download videos you want to keep.

## Running it
The camera only works over HTTPS (or on `localhost`). Host this folder on any static HTTPS host
(for example Netlify Drop: drag the folder onto https://app.netlify.com/drop), open the link on the
phone/tablet, then "Add to Home Screen". No build step, no server code.

To try it on a computer: in this folder run `python3 -m http.server 8000` and open http://localhost:8000.

## Publishing
This repository is linked to Netlify. Every push to `main` goes live automatically; there is no build step.
After changing app files, bump the `CACHE` name in `sw.js` so installed copies pick up the update.
