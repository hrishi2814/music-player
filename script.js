const musicData = [
    {
        title: "Neon Dreams",
        artist: "Cyber Soul",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        type: 'mp3',
        color: "#FFD93D"
    },
    {
        title: "Midnight Drive",
        artist: "Synthwave Boy",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        type: 'mp3',
        color: "#FF6B6B"
    },
    {
        title: "Digital Love",
        artist: "Future Funk",
        src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        type: 'mp3',
        color: "#4D96FF"
    }
];

// DOM Elements
const audio = document.getElementById('audio-player');
const playBtn = document.getElementById('play-btn');
const playIcon = document.getElementById('play-icon');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const shuffleBtn = document.getElementById('shuffle-btn');
const repeatBtn = document.getElementById('repeat-btn');
const progressContainer = document.getElementById('progress-container');
const progressFill = document.getElementById('progress-fill');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const volumeSlider = document.getElementById('volume-slider');
const volumeIcon = document.getElementById('volume-icon');
const muteBtn = document.getElementById('mute-btn');
const playlistBtn = document.getElementById('playlist-btn');
const closePlaylistBtn = document.getElementById('close-playlist');
const playlistPanel = document.getElementById('playlist-panel');
const playlistItems = document.getElementById('playlist-items');
const trackTitle = document.getElementById('track-title');
const trackArtist = document.getElementById('track-artist');
const albumArtWrapper = document.getElementById('album-art-wrapper');
const albumArtPlaceholder = document.querySelector('.album-art-placeholder');

// New DOM Elements for Local Files
const addFilesBtn = document.getElementById('add-files-btn');
const addFolderBtn = document.getElementById('add-folder-btn');
const fileInput = document.getElementById('file-input');
const folderInput = document.getElementById('folder-input');

// State
let currentSongIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;

// Initialization
function init() {
    loadSong(currentSongIndex);
    renderPlaylist();
    // Start progress loop
    setInterval(updateProgressLoop, 500);
}

// Load Song Details
function loadSong(index) {
    if (index < 0 || index >= musicData.length) return;

    const song = musicData[index];
    trackTitle.innerText = song.title;
    trackArtist.innerText = song.artist;

    // Reset UI
    progressFill.style.width = '0%';
    currentTimeEl.innerText = "0:00";

    // Stop previous
    audio.pause();

    audio.src = song.src;
    albumArtPlaceholder.style.background = song.color || '#FFD93D';

    updatePlaylistActiveItem();
    updatePlayButton();
}

// Play/Pause
function togglePlay() {
    if (isPlaying) {
        pauseSong();
    } else {
        playSong();
    }
}

function playSong() {
    isPlaying = true;
    audio.play().catch(error => {
        console.error("Playback failed:", error);
        isPlaying = false;
        updatePlayButton();
    });
    updatePlayButton();
}

function pauseSong() {
    isPlaying = false;
    audio.pause();
    updatePlayButton();
}

function updatePlayButton() {
    if (isPlaying) {
        playBtn.classList.add('playing');
        playIcon.classList.remove('fa-play');
        playIcon.classList.add('fa-pause');
    } else {
        playBtn.classList.remove('playing');
        playIcon.classList.remove('fa-pause');
        playIcon.classList.add('fa-play');
    }
}

// Navigation
function prevSong() {
    // Logic to restart song if > 3s played
    let currentTime = audio.currentTime;

    if (currentTime > 3) {
        audio.currentTime = 0;
        return;
    }

    if (isShuffle) {
        currentSongIndex = getRandomIndex();
    } else {
        currentSongIndex--;
        if (currentSongIndex < 0) {
            currentSongIndex = musicData.length - 1;
        }
    }

    loadSong(currentSongIndex);
    playSong();
}

function nextSong() {
    if (isShuffle) {
        currentSongIndex = getRandomIndex();
    } else {
        currentSongIndex++;
        if (currentSongIndex > musicData.length - 1) {
            currentSongIndex = 0;
        }
    }

    loadSong(currentSongIndex);
    playSong();
}

function getRandomIndex() {
    let newIndex;
    do {
        newIndex = Math.floor(Math.random() * musicData.length);
    } while (newIndex === currentSongIndex && musicData.length > 1);
    return newIndex;
}

// Progress Bar
function updateProgressLoop() {
    if (!isPlaying) return;

    let currentTime = audio.currentTime;
    let duration = audio.duration;

    if (isNaN(duration) || duration === 0) return;

    const progressPercent = (currentTime / duration) * 100;
    progressFill.style.width = `${progressPercent}%`;

    // Time formatting
    currentTimeEl.innerText = formatTime(currentTime);
    durationEl.innerText = formatTime(duration);
}

function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    let sec = Math.floor(seconds % 60);
    if (sec < 10) sec = `0${sec}`;
    return `${min}:${sec}`;
}

function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;

    if (!isNaN(duration)) {
        audio.currentTime = (clickX / width) * duration;
    }
}

// Volume
function setVolume() {
    const val = volumeSlider.value;
    audio.volume = val / 100;
    updateVolumeIcon();
}

function updateVolumeIcon() {
    const val = volumeSlider.value;
    volumeIcon.className = '';
    if (val > 50) {
        volumeIcon.classList.add('fa-solid', 'fa-volume-high');
    } else if (val > 0) {
        volumeIcon.classList.add('fa-solid', 'fa-volume-low');
    } else {
        volumeIcon.classList.add('fa-solid', 'fa-volume-xmark');
    }
}

function toggleMute() {
    const currentVol = volumeSlider.value;
    if (currentVol > 0) {
        volumeSlider.dataset.prev = currentVol;
        volumeSlider.value = 0;
    } else {
        volumeSlider.value = volumeSlider.dataset.prev || 80;
    }
    setVolume();
}

// Shuffle & Repeat
function toggleShuffle() {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);
}

function toggleRepeat() {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle('active', isRepeat);
}

// Playlist
function renderPlaylist() {
    playlistItems.innerHTML = '';
    musicData.forEach((song, index) => {
        const li = document.createElement('li');
        li.classList.add('playlist-item');
        if (index === currentSongIndex) li.classList.add('active');

        const iconClass = 'fa-music';

        li.innerHTML = `
            <i class="fa-brands ${iconClass} playlist-item-icon"></i>
            <div class="playlist-item-info">
                <span class="playlist-item-title">${song.title}</span>
                <span class="playlist-item-artist">${song.artist}</span>
            </div>
        `;

        li.addEventListener('click', () => {
            currentSongIndex = index;
            loadSong(currentSongIndex);
            playSong();
            togglePlaylist();
        });

        playlistItems.appendChild(li);
    });
}

function updatePlaylistActiveItem() {
    const items = document.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
        if (index === currentSongIndex) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

function togglePlaylist() {
    playlistPanel.classList.toggle('show');
}

// File Handling
addFilesBtn.addEventListener('click', () => {
    fileInput.click();
});

addFolderBtn.addEventListener('click', () => {
    folderInput.click();
});

fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
    // Reset input so same files can be selected again if needed
    fileInput.value = '';
});

folderInput.addEventListener('change', (e) => {
    handleFiles(e.target.files);
    folderInput.value = '';
});

function handleFiles(files) {
    if (!files || files.length === 0) return;

    let addedCount = 0;
    Array.from(files).forEach(file => {
        if (file.type.startsWith('audio/')) {
            const song = {
                title: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
                artist: 'Local File',
                src: URL.createObjectURL(file),
                type: 'local',
                color: getRandomColor()
            };
            musicData.push(song);
            addedCount++;
        }
    });

    if (addedCount > 0) {
        renderPlaylist();
        // If it's the first time adding songs and playlist was empty/default, maybe switch to new song?
        // For now, just render.
        if (musicData.length === addedCount) {
            // If these were the first songs
            currentSongIndex = 0;
            loadSong(0);
        }
    }
}

function getRandomColor() {
    const colors = ['#FFD93D', '#FF6B6B', '#4D96FF', '#6BCB77', '#9B59B6', '#E67E22'];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Event Listeners
playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', prevSong);
nextBtn.addEventListener('click', nextSong);
audio.addEventListener('ended', () => {
    if (isRepeat) {
        playSong();
    } else {
        nextSong();
    }
});
progressContainer.addEventListener('click', setProgress);
volumeSlider.addEventListener('input', setVolume);
muteBtn.addEventListener('click', toggleMute);
shuffleBtn.addEventListener('click', toggleShuffle);
repeatBtn.addEventListener('click', toggleRepeat);
playlistBtn.addEventListener('click', togglePlaylist);
closePlaylistBtn.addEventListener('click', togglePlaylist);

// Init
init();
