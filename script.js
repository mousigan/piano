const pianoKeys = document.querySelectorAll('.piano-wrapper .key');
const drumPads = document.querySelectorAll('.drum-pad');
const tabBtns = document.querySelectorAll('.tab-btn');
const views = document.querySelectorAll('.view');
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        views.forEach(v => v.classList.remove('active'));
        btn.classList.add('active');
        const targetId = btn.getAttribute('data-target');
        document.getElementById(targetId).classList.add('active');
    });
});
let isRecording = false;
let recordedNotes = [];
let recordingStartTime = 0;
let playbackTimeouts = [];
const recordBtn = document.getElementById('record-btn');
const stopBtn = document.getElementById('stop-btn');
const playBtn = document.getElementById('play-btn');
const statusIndicator = document.getElementById('status-indicator');
function playSound(soundKey, buttonElement) {
    if (!soundKey) return;
    const audio = new Audio(`music/${soundKey}.mp3`);
    audio.currentTime = 0;
    audio.play();
    if (buttonElement && !buttonElement.classList.contains('active')) {
        buttonElement.classList.add('active');
        setTimeout(() => buttonElement.classList.remove('active'), 100);
    }
    if (isRecording) {
        const timestamp = Date.now() - recordingStartTime;
        let noteData = {
            soundKey,
            timestamp
        };
        if (buttonElement) {
            if (buttonElement.id) noteData.btnId = buttonElement.id;
            if (buttonElement.dataset.key) noteData.btnDataKey = buttonElement.dataset.key;
        }
        recordedNotes.push(noteData);
    }
}
pianoKeys.forEach(btn => {
    btn.addEventListener('click', () => {
        const soundKey = btn.getAttribute('data-sound');
        playSound(soundKey, btn);
    });
});
drumPads.forEach(btn => {
    btn.addEventListener('click', () => {
        const soundKey = btn.getAttribute('data-sound');
        playSound(soundKey, btn);
    });
});
document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    const pianoBtn = document.querySelector(`.key[data-key="${key}"]`);
    if (pianoBtn && document.getElementById('piano-view').classList.contains('active')) {
        playSound(pianoBtn.dataset.sound, pianoBtn);
        return;
    }
    const drumBtn = document.querySelector(`.drum-pad[data-key="${event.key}"]`);
    if (drumBtn) {
        playSound(drumBtn.dataset.sound, drumBtn);
        return;
    }
    if (pianoBtn) {
        playSound(pianoBtn.dataset.sound, pianoBtn);
    }
});
recordBtn.addEventListener('click', () => {
    if (isRecording) return;
    isRecording = true;
    recordedNotes = [];
    recordingStartTime = Date.now();
    recordBtn.disabled = true;
    recordBtn.classList.add('recording');
    stopBtn.disabled = false;
    playBtn.disabled = true;
    statusIndicator.className = 'status recording';
});
stopBtn.addEventListener('click', () => {
    if (!isRecording && playbackTimeouts.length === 0) return;
    isRecording = false;
    playbackTimeouts.forEach(id => clearTimeout(id));
    playbackTimeouts = [];
    recordBtn.disabled = false;
    recordBtn.classList.remove('recording');
    stopBtn.disabled = true;
    playBtn.disabled = recordedNotes.length === 0;
    statusIndicator.className = 'status';
});
playBtn.addEventListener('click', () => {
    if (recordedNotes.length === 0) return;
    playBtn.disabled = true;
    recordBtn.disabled = true;
    stopBtn.disabled = false;
    statusIndicator.className = 'status playing';
    recordedNotes.forEach(note => {
        const timeoutId = setTimeout(() => {
            let btn = null;
            if (note.btnId) btn = document.getElementById(note.btnId);
            else if (note.btnDataKey) btn = document.querySelector(`.drum-pad[data-key="${note.btnDataKey}"]`);
            playSound(note.soundKey, btn);
        }, note.timestamp);
        playbackTimeouts.push(timeoutId);
    });
    const lastNoteTime = recordedNotes[recordedNotes.length - 1].timestamp;
    const finishTimeout = setTimeout(() => {
        playBtn.disabled = false;
        recordBtn.disabled = false;
        stopBtn.disabled = true;
        statusIndicator.className = 'status';
        playbackTimeouts = [];
    }, lastNoteTime + 500);
    playbackTimeouts.push(finishTimeout);
});
