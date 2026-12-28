const songs = [
    {
        title: "Do I Wanna Know?",
        artist: "Arctic Monkeys",
        file: "music/song.mp3",
        cover: "covers/cover.jpg",
        color: "#F5F7F7",
        frequency: 0.12,
        particles: 35,
        spread: 6
    },
    {
        title: "I Wanna Be Yours",
        artist: "Arctic Monkeys",
        file: "music/song1.mp3",
        cover: "covers/cover 1.jpg",
        color: "#9B7CBD",
        frequency: 0.12,
        particles: 35,
        spread: 6
    },
    {
        title: "R U Mine?",
        artist: "Arctic Monkeys",
        file: "music/song2.mp3",
        cover: "covers/cover 2.jpg",
        color: "#B64A60",
        frequency: 0.12,
        particles: 35,
        spread: 6
    }
];

let currentSongIndex = 0;

let audioContext;
let analyser;
let source;
let dataArray;

const audio = document.getElementById("audio");
const play = document.getElementById("play");
const previous = document.getElementById("previous");
const next = document.getElementById("next");
const volume = document.getElementById("volume");
const progress = document.getElementById("progress");

const currentTime = document.getElementById("current-time");
const duration = document.getElementById("duration");

play.addEventListener("click", async () => {
    if (audio.paused) {
        try {
            await setupAudio();
            await audio.play();
        } catch (error) {
            console.error("Error de reproducción:", error);
        }
    } else {
        audio.pause();
    }
});

audio.addEventListener("play", () => {
    play.textContent = "❚❚";
});

audio.addEventListener("pause", () => {
    play.textContent = "▶";
});

audio.volume = 0.75;

volume.addEventListener("input", () => {
    audio.volume = volume.value / 100;
});

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
        const percentage = (audio.currentTime / audio.duration) * 100;

        progress.value = percentage;
        currentTime.textContent = formatTime(audio.currentTime);
    }
});

progress.addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) {
        audio.currentTime = (progress.value / 100) * audio.duration;
    }
});

previous.addEventListener("click", async () => {
    const index = (currentSongIndex - 1 + songs.length)
        % songs.length;

    loadSong(index);

    await setupAudio();
    await audio.play();
});

next.addEventListener("click", async () => {
    const index = (currentSongIndex + 1) % songs.length;

    loadSong(index);

    await setupAudio();
    await audio.play();
});

// Visualizador de ondas
const canvas = document.getElementById("waveform");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);

let phase = 0;

function drawWave() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.beginPath();

    ctx.strokeStyle = "#f5f7f7";
    ctx.lineWidth = 2;

    const amplitude = 60;
    const frequency = 0.25;
    const centerY = canvas.height / 2;

    for (let x = 0; x <= canvas.width; x++) {

        const y = centerY +
            Math.sin(x * frequency + phase) * amplitude;

        if (x === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    }

    ctx.stroke();
}

function animateWave() {

    if (!audio.paused) {
        phase += 0.08;
    }

    drawWave();

    requestAnimationFrame(animateWave);
}


function drawWave() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

const song = songs[currentSongIndex];

const amplitude = getAmplitude();
const frequency = song.frequency;
const centerY = canvas.height / 2;
const particles = song.particles;
const spread = song.spread;

ctx.fillStyle = song.color;
    for (let x = 0; x < canvas.width; x++) {

        const envelope =
            0.2 + 0.8 * Math.pow(
                Math.sin(x / canvas.width * Math.PI * 2),
                2
            );

        const waveY = centerY +
            Math.sin(x * frequency + phase)
            * amplitude
            * envelope;

        for (let i = 0; i < particles; i++) {

            const offsetX =
                (Math.random() - 0.5) * spread;

            const offsetY =
                (Math.random() - 0.5) * spread * 2;

            const size =
                Math.random() * 1.5 + 0.3;

            ctx.globalAlpha =
                Math.random() * 0.7 + 0.2;

            ctx.fillRect(
                x + offsetX,
                waveY + offsetY,
                size,
                size
            );
        }
    }

    ctx.globalAlpha = 1;
}
function getAmplitude() {

    if (!analyser || audio.paused) {
        return 0;
    }

    analyser.getByteFrequencyData(dataArray);

    let sum = 0;

    for (let i = 0; i < 40; i++) {
        sum += dataArray[i];
    }

    const average = sum / 40;

    return (average / 255) * 110;
}

async function setupAudio() {

    if (!audioContext) {

        audioContext = new AudioContext();

        analyser = audioContext.createAnalyser();

        source = audioContext.createMediaElementSource(audio);

        source.connect(analyser);

        analyser.connect(audioContext.destination);

        analyser.fftSize = 2048;

        analyser.smoothingTimeConstant = 0.85;

        dataArray = new Uint8Array(
            analyser.frequencyBinCount
        );
    }

    if (audioContext.state === "suspended") {
        await audioContext.resume();
    }
}

animateWave();

function loadSong(index) {
    currentSongIndex = index;

    const song = songs[currentSongIndex];

    audio.src = song.file;
    audio.load();

    document.getElementById("song-title").textContent = song.title;
    document.getElementById("song-artist").textContent = song.artist;

    progress.value = 0;
    currentTime.textContent = "0:00";
}

function renderLibrary() {
    const songList = document.getElementById("song-list");
    const trackCount = document.getElementById("track-count");

    trackCount.textContent = `${songs.length} TRACKS`;

    songList.innerHTML = "";

    songs.forEach((song, index) => {
        const item = document.createElement("button");
        item.className = "song-item";

        item.innerHTML = `
            <img src="${song.cover}" alt="Portada">

            <div class="song-info">
                <h3>${song.title}</h3>
                <p>${song.artist}</p>
            </div>

            <span class="song-color"
                style="background: ${song.color}">
            </span>
            <span class="song-play">▶</span>
        `;

         // Reproducir canción seleccionada
        item.addEventListener("click", async () => {
            loadSong(index);
            await setupAudio();
            await audio.play();
        });

        songList.appendChild(item);
    });
}

renderLibrary();

function updateLibrary() {
    const items = document.querySelectorAll(".song-item");

    items.forEach((item, index) => {
        const isActive = index === currentSongIndex;
        const isPlaying = isActive && !audio.paused;
        const color = songs[index].color;

        item.classList.toggle("active", isActive);

        const icon = item.querySelector(".song-play");
        const title = item.querySelector(".song-info h3");

        icon.textContent = isPlaying ? "❚❚" : "▶";

        // Color del marco
        item.style.borderColor = isActive ? color : "#29252e";

        // Color del título
        title.style.setProperty(
            "color",
            isActive ? color : "#e1dce6",
            "important"
        );

        // Iluminación del marco
        item.style.boxShadow = isActive
            ? `0 0 12px ${color}40`
            : "none";

        // Iluminación del título
        title.style.textShadow = isActive
            ? `0 0 8px ${color}60`
            : "none";
    });
}

audio.addEventListener("play", updateLibrary);
audio.addEventListener("pause", updateLibrary);
audio.addEventListener("loadstart", updateLibrary);

updateLibrary();