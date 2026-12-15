

const tracks = [
  {
    title: "greedy",
    artist: "Tate McRae",
    file: "music/Tate McRae - greedy (Official Video).mp3"
  },
  {
    title: "Everybody Dies In Their Nightmares",
    artist: "XXXTENTACION",
    file: "music/xxxtentacion-everybody-dies-in-their-nightmare-feat-shiloh-dynasty.mp3"
  },
  {
    title: "Jocelyn Flores",
    artist: "XXXTENTACION",
    file: "music/xxxtentacion-jocelyn-flores-audio.mp3"
  },
  {
    title: "No Surprises (Instrumental)",
    artist: "Radiohead",
    file: "music/Radiohead - No surprises - Instrumental.mp3"
  },
  {
    title: "changes",
    artist: "XXXTENTACION",
    file: "music/XXXTENTACION - changes.mp3"
  },
  {
    title: "MOONLIGHT",
    artist: "XXXTENTACION",
    file: "music/xxxtentacion - MOONLIGHT.mp3"
  },
  {
    title: "Just Keep Watching",
    artist: "Tate McRae",
    file: "music/SpotiDown.App - Just Keep Watching _From F1_ The Movie_ - Tate McRae.mp3"
  }
];


const audio = document.getElementById("audio");
const $ = (id) => document.getElementById(id);

let currentIndex = 0;

let repeatMode = "off";
// off | once | all

let repeatOnceRemaining = 0;
let shuffle = false;
let shuffledOrder = [];
let shufflePosition = 0;
let isFavorite = false;


// TIME FORMATTER

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds)) return "0:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");

  return `${mins}:${secs}`;
};


// BUILD LIBRARY

function buildLibrary() {
  $("track-list").innerHTML = "";

  tracks.forEach((track, index) => {
    const row = document.createElement("button");

    row.className = "track-row";
    row.type = "button";
    row.dataset.index = index;

    row.innerHTML = `
      <span class="track-thumb">p.</span>

      <span class="track-info">
        <strong></strong>
        <span></span>
      </span>

      <span class="track-playing"></span>
    `;

    row.querySelector("strong").textContent = track.title;

    row.querySelector(".track-info span").textContent =
      track.artist;

    row.addEventListener("click", () => {
      loadTrack(index, true);
    });

    $("track-list").appendChild(row);
  });

  updateLibrary();
}


// UPDATE LIBRARY DISPLAY

function updateLibrary() {
  [...$("track-list").children].forEach((row, i) => {
    const active = i === currentIndex;

    row.classList.toggle("current", active);

    row.querySelector(".track-playing").textContent =
      active && !audio.paused ? "♫" : "";
  });
}


// UPDATE ARTWORK

function updateArtwork() {
  const palettes = [
    ["#f3a5c3", "#5a4655"],
    ["#a6a2b1", "#34313d"],
    ["#e6a5bd", "#6a4358"],
    ["#c9c8d0", "#55535f"],
    ["#efb1c8", "#765267"],
    ["#a8a5b4", "#393744"],
    ["#f4a8c7", "#75435d"]
  ];

  const [a, b] = palettes[currentIndex];

  $("artwork").style.background =
    `linear-gradient(145deg, ${a}, ${b})`;
}


// MEDIA SESSION API
// Lock-screen and notification controls.

function updateMediaSession() {
  if (!("mediaSession" in navigator)) return;

  const track = tracks[currentIndex];

  try {
    navigator.mediaSession.metadata =
      new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: "Paper Library"
      });

    navigator.mediaSession.playbackState =
      audio.paused ? "paused" : "playing";

    navigator.mediaSession.setActionHandler(
      "play",
      () => play()
    );

    navigator.mediaSession.setActionHandler(
      "pause",
      () => pause()
    );

    navigator.mediaSession.setActionHandler(
      "previoustrack",
      () => previousTrack()
    );

    navigator.mediaSession.setActionHandler(
      "nexttrack",
      () => nextTrack()
    );

    navigator.mediaSession.setActionHandler(
      "seekbackward",
      (details) => {
        seekBy(-(details.seekOffset || 10));
      }
    );

    navigator.mediaSession.setActionHandler(
      "seekforward",
      (details) => {
        seekBy(details.seekOffset || 10);
      }
    );

    navigator.mediaSession.setActionHandler(
      "seekto",
      (details) => {
        if (Number.isFinite(details.seekTime)) {
          audio.currentTime = details.seekTime;
        }
      }
    );

  } catch (error) {
    console.info(
      "Some media controls are not supported.",
      error
    );
  }
}


// LOAD TRACK

function loadTrack(index, autoplay = false) {
  currentIndex = (index + tracks.length) % tracks.length;

  repeatOnceRemaining =
    repeatMode === "once" ? 1 : 0;

  const track = tracks[currentIndex];

  audio.src = track.file;

  $("now-label").textContent = "PAPER SESSIONS";
  $("track-title").textContent = track.title;
  $("track-artist").textContent = track.artist;

  $("track-index").textContent =
    `${String(currentIndex + 1).padStart(2, "0")} / 07`;

  $("current-time").textContent = "0:00";
  $("duration").textContent = "0:00";

  $("seek").value = 0;

  $("seek").style.setProperty(
    "--progress",
    "0%"
  );

  updateArtwork();
  updateLibrary();
  updateMediaSession();

  if (autoplay) {
    play();
  } else {
    $("playing-status").textContent =
      "READY WHEN YOU ARE";

    updatePlayButton();
  }
}


// PLAY

async function play() {
  if (!audio.src) {
    loadTrack(currentIndex, false);
  }

  try {
    await audio.play();

    $("playing-status").textContent =
      "NOW PLAYING";

  } catch (error) {
    $("playing-status").textContent =
      "TAP PLAY TO START";

    console.warn(
      "Playback could not start:",
      error
    );
  }

  updatePlayButton();
  updateMediaSession();
  updateLibrary();
}


// PAUSE

function pause() {
  audio.pause();

  $("playing-status").textContent = "PAUSED";

  updatePlayButton();
  updateMediaSession();
  updateLibrary();
}


// PLAY BUTTON

function updatePlayButton() {
  const playing = !audio.paused;

  $("play-symbol").textContent =
    playing ? "Ⅱ" : "▶";

  $("play-button").setAttribute(
    "aria-label",
    playing ? "Pause" : "Play"
  );

  $("play-button").title =
    playing ? "Pause" : "Play";
}


// NEXT TRACK

function nextTrack() {
  if (shuffle) {
    if (!shuffledOrder.length) {
      makeShuffleOrder();
    }

    shufflePosition =
      (shufflePosition + 1) % shuffledOrder.length;

    loadTrack(
      shuffledOrder[shufflePosition],
      true
    );

  } else {
    loadTrack(
      (currentIndex + 1) % tracks.length,
      true
    );
  }
}


// PREVIOUS TRACK

function previousTrack() {
  // If more than 3 seconds have passed,
  // restart the current song.

  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }

  if (shuffle && shuffledOrder.length) {
    shufflePosition =
      (shufflePosition - 1 + shuffledOrder.length) %
      shuffledOrder.length;

    loadTrack(
      shuffledOrder[shufflePosition],
      true
    );

  } else {
    loadTrack(
      (currentIndex - 1 + tracks.length) %
      tracks.length,
      true
    );
  }
}


// REWIND / FORWARD

function seekBy(seconds) {
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = Math.max(
      0,
      Math.min(
        audio.duration,
        audio.currentTime + seconds
      )
    );
  }
}


// SHUFFLE

function makeShuffleOrder() {
  shuffledOrder = tracks
    .map((_, i) => i)
    .filter(i => i !== currentIndex);

  for (
    let i = shuffledOrder.length - 1;
    i > 0;
    i--
  ) {
    const j = Math.floor(
      Math.random() * (i + 1)
    );

    [
      shuffledOrder[i],
      shuffledOrder[j]
    ] = [
      shuffledOrder[j],
      shuffledOrder[i]
    ];
  }

  shuffledOrder.unshift(currentIndex);
  shufflePosition = 0;
}


// REPEAT MODES

function cycleRepeat() {
  repeatMode =
    repeatMode === "off"
      ? "once"
      : repeatMode === "once"
        ? "all"
        : "off";

  repeatOnceRemaining =
    repeatMode === "once" ? 1 : 0;

  const labels = {
    off: "OFF",
    once: "ONCE",
    all: "ALL"
  };

  $("repeat-label").textContent =
    labels[repeatMode];

  $("repeat-button").classList.toggle(
    "selected",
    repeatMode !== "off"
  );

  $("repeat-button").setAttribute(
    "aria-label",
    `Repeat mode: ${labels[repeatMode]}`
  );
}


// BUTTON EVENTS

$("play-button").addEventListener(
  "click",
  () => {
    audio.paused ? play() : pause();
  }
);

$("previous-button").addEventListener(
  "click",
  previousTrack
);

$("next-button").addEventListener(
  "click",
  nextTrack
);

$("backward-button").addEventListener(
  "click",
  () => seekBy(-10)
);

$("forward-button").addEventListener(
  "click",
  () => seekBy(10)
);

$("repeat-button").addEventListener(
  "click",
  cycleRepeat
);


// SHUFFLE BUTTON

$("shuffle-button").addEventListener(
  "click",
  () => {
    shuffle = !shuffle;

    $("shuffle-state").textContent =
      shuffle ? "On" : "Off";

    $("shuffle-button").classList.toggle(
      "selected",
      shuffle
    );

    if (shuffle) {
      makeShuffleOrder();
    }
  }
);


// FAVORITE BUTTON

$("favorite-button").addEventListener(
  "click",
  () => {
    isFavorite = !isFavorite;

    $("favorite-button").textContent =
      isFavorite ? "♥" : "♡";

    $("favorite-button").classList.toggle(
      "active",
      isFavorite
    );
  }
);


// SEEK BAR

$("seek").addEventListener(
  "input",
  (event) => {
    if (Number.isFinite(audio.duration)) {
      audio.currentTime =
        (Number(event.target.value) / 1000) *
        audio.duration;
    }
  }
);


// AUDIO EVENTS

audio.addEventListener(
  "loadedmetadata",
  () => {
    $("duration").textContent =
      formatTime(audio.duration);
  }
);


audio.addEventListener(
  "timeupdate",
  () => {
    const duration = audio.duration || 0;

    const progress = duration
      ? audio.currentTime / duration * 100
      : 0;

    $("seek").value =
      Math.round(progress * 10);

    $("seek").style.setProperty(
      "--progress",
      `${progress}%`
    );

    $("current-time").textContent =
      formatTime(audio.currentTime);

    $("duration").textContent =
      formatTime(duration);
  }
);


audio.addEventListener(
  "play",
  () => {
    updatePlayButton();
    updateMediaSession();
    updateLibrary();

    $("playing-status").textContent =
      "NOW PLAYING";
  }
);


audio.addEventListener(
  "pause",
  () => {
    updatePlayButton();
    updateMediaSession();
    updateLibrary();
  }
);


// SONG ENDS

audio.addEventListener(
  "ended",
  () => {

    // Repeat current track once.

    if (
      repeatMode === "once" &&
      repeatOnceRemaining > 0
    ) {
      repeatOnceRemaining--;

      audio.currentTime = 0;
      play();

    }

    // Repeat the entire library.

    else if (
      repeatMode === "all" ||
      currentIndex < tracks.length - 1 ||
      shuffle
    ) {
      nextTrack();

    }

    // End of library.

    else {
      pause();
      audio.currentTime = 0;
    }
  }
);


// ERROR HANDLING

audio.addEventListener(
  "error",
  () => {
    $("playing-status").textContent =
      "FILE COULD NOT BE LOADED";
  }
);


// INITIALIZE PAPER

buildLibrary();

loadTrack(0, false);
