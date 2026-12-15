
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
const trackList = document.getElementById("trackList");

const playerTitle = document.getElementById("playerTitle");
const playerArtist = document.getElementById("playerArtist");
const playButton = document.getElementById("playButton");
const playIcon = document.getElementById("playIcon");

const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");
const shuffleButton = document.getElementById("shuffleButton");
const shuffleTop = document.getElementById("shuffleTop");
const repeatButton = document.getElementById("repeatButton");
const repeatIndicator = document.getElementById("repeatIndicator");

const progressBar = document.getElementById("progressBar");
const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");
const volumeBar = document.getElementById("volumeBar");

let currentTrack = -1;
let isShuffle = false;
let repeatMode = 0;
// 0 = off, 1 = repeat current, 2 = repeat all

let previousShuffleTrack = -1;

audio.volume = 0.8;


// Build the music list
function renderTracks() {
  trackList.innerHTML = "";

  tracks.forEach((track, index) => {
    const item = document.createElement("div");
    item.className = "track";
    item.dataset.index = index;

    item.innerHTML = `
      <div class="track-number">${String(index + 1).padStart(2, "0")}</div>
      <div class="track-cover">♪</div>
      <div class="track-details">
        <div class="track-name"></div>
        <div class="track-artist"></div>
      </div>
      <div class="track-duration" id="duration-${index}">--:--</div>
    `;

    item.querySelector(".track-name").textContent = track.title;
    item.querySelector(".track-artist").textContent = track.artist;

    item.addEventListener("click", () => {
      playTrack(index);
    });

    trackList.appendChild(item);

    // Load each track's duration
    const tempAudio = new Audio();
    tempAudio.preload = "metadata";
    tempAudio.src = track.file;

    tempAudio.addEventListener("loadedmetadata", () => {
      const time = formatTime(tempAudio.duration);
      const durationElement = document.getElementById(`duration-${index}`);

      if (durationElement) {
        durationElement.textContent = time;
      }
    });
  });

  document.getElementById("songCount").textContent =
    `${tracks.length} songs`;
}


// Format seconds into minutes and seconds
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}


// Play a selected track
function playTrack(index) {
  if (index < 0 || index >= tracks.length) return;

  currentTrack = index;

  const track = tracks[index];

  audio.src = track.file;
  audio.load();

  audio.play().catch(error => {
    console.error("Playback error:", error);
  });

  playerTitle.textContent = track.title;
  playerArtist.textContent = track.artist;

  updatePlayButton();
  updateActiveTrack();
  updateMediaSession();
}


// Update selected track styling
function updateActiveTrack() {
  document.querySelectorAll(".track").forEach((item, index) => {
    item.classList.toggle("active", index === currentTrack);
  });
}


// Play / pause icon
function updatePlayButton() {
  if (audio.paused) {
    playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
    playButton.setAttribute("aria-label", "Play");
  } else {
    playIcon.innerHTML = '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>';
    playButton.setAttribute("aria-label", "Pause");
  }
}


// Play or pause
playButton.addEventListener("click", () => {
  if (currentTrack === -1) {
    playTrack(0);
    return;
  }

  if (audio.paused) {
    audio.play().catch(console.error);
  } else {
    audio.pause();
  }
});

audio.addEventListener("play", updatePlayButton);
audio.addEventListener("pause", updatePlayButton);


// Next track
function nextTrack() {
  if (currentTrack === -1) {
    playTrack(0);
    return;
  }

  if (isShuffle && tracks.length > 1) {
    let next;

    do {
      next = Math.floor(Math.random() * tracks.length);
    } while (next === currentTrack);

    previousShuffleTrack = currentTrack;
    playTrack(next);
    return;
  }

  if (currentTrack < tracks.length - 1) {
    playTrack(currentTrack + 1);
  } else if (repeatMode === 2) {
    playTrack(0);
  } else {
    audio.pause();
    audio.currentTime = 0;
  }
}


// Previous track
function previousTrack() {
  if (currentTrack === -1) {
    playTrack(0);
    return;
  }

  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }

  if (isShuffle && previousShuffleTrack !== -1) {
    playTrack(previousShuffleTrack);
    previousShuffleTrack = -1;
    return;
  }

  if (currentTrack > 0) {
    playTrack(currentTrack - 1);
  } else {
    playTrack(tracks.length - 1);
  }
}

nextButton.addEventListener("click", nextTrack);
previousButton.addEventListener("click", previousTrack);


// Shuffle
function toggleShuffle() {
  isShuffle = !isShuffle;

  shuffleButton.classList.toggle("selected", isShuffle);
  shuffleTop.style.color = isShuffle ? "var(--blue)" : "var(--muted)";
}

shuffleButton.addEventListener("click", toggleShuffle);
shuffleTop.addEventListener("click", toggleShuffle);


// Repeat modes
function toggleRepeat() {
  repeatMode = (repeatMode + 1) % 3;

  repeatButton.classList.toggle("selected", repeatMode !== 0);

  repeatIndicator.classList.toggle("visible", repeatMode !== 0);

  if (repeatMode === 1) {
    repeatButton.title = "Repeat current song";
  } else if (repeatMode === 2) {
    repeatButton.title = "Repeat all songs";
  } else {
    repeatButton.title = "Repeat off";
  }
}

repeatButton.addEventListener("click", toggleRepeat);


// Automatically move to the next song
audio.addEventListener("ended", () => {
  if (repeatMode === 1) {
    audio.currentTime = 0;
    audio.play();
  } else {
    nextTrack();
  }
});


// Progress bar
audio.addEventListener("timeupdate", () => {
  if (!Number.isFinite(audio.duration)) return;

  const percentage = (audio.currentTime / audio.duration) * 100;

  progressBar.value = percentage;
  progressBar.style.background =
    `linear-gradient(to right, var(--blue) ${percentage}%, #29364b ${percentage}%)`;

  currentTime.textContent = formatTime(audio.currentTime);
  duration.textContent = formatTime(audio.duration);
});

progressBar.addEventListener("input", () => {
  if (!Number.isFinite(audio.duration)) return;

  audio.currentTime =
    (progressBar.value / 100) * audio.duration;
});


// Volume
volumeBar.addEventListener("input", () => {
  audio.volume = volumeBar.value / 100;
});


// Media Session: lock-screen and notification controls
function updateMediaSession() {
  if (!("mediaSession" in navigator) || currentTrack === -1) return;

  const track = tracks[currentTrack];

  navigator.mediaSession.metadata = new MediaMetadata({
    title: track.title,
    artist: track.artist,
    album: "Music"
  });

  navigator.mediaSession.setActionHandler("play", () => {
    audio.play();
  });

  navigator.mediaSession.setActionHandler("pause", () => {
    audio.pause();
  });

  navigator.mediaSession.setActionHandler("previoustrack", previousTrack);
  navigator.mediaSession.setActionHandler("nexttrack", nextTrack);

  navigator.mediaSession.setActionHandler("seekbackward", () => {
    audio.currentTime = Math.max(0, audio.currentTime - 10);
  });

  navigator.mediaSession.setActionHandler("seekforward", () => {
    audio.currentTime = Math.min(
      audio.duration || 0,
      audio.currentTime + 10
    );
  });
}


// Initialize
renderTracks();
updatePlayButton();
