// Palet warna untuk kotak-kotak baru
const colorPalette = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6", "#64748b"];

// Nilai awal: Semuanya teks kosong "........."
let segments = [
    { label: ".........", color: colorPalette[0] },
    { label: ".........", color: colorPalette[1] },
    { label: ".........", color: colorPalette[2] },
    { label: ".........", color: colorPalette[3] },
    { label: ".........", color: colorPalette[4] },
    { label: ".........", color: colorPalette[5] }
];

const wheel = document.getElementById('wheel');
const wheelSegments = document.getElementById('wheel-segments');
const wheelText = document.getElementById('wheel-text');
const spinBtn = document.getElementById('spin-btn');
const fastBtn = document.getElementById('fast-btn'); 
const resultDisplay = document.getElementById('result-display');
const resultText = document.getElementById('result-text');
const closeBtn = document.getElementById('close-btn');

// Element Pengaturan
const segmentInputsContainer = document.getElementById('segment-inputs');
const addSegmentBtn = document.getElementById('add-segment-btn');

let currentRotation = 0;
let isSpinning = false;

// Fungsi untuk menggambar ulang roda
function initWheel() {
    // BERSIHKAN teks lama sebelum menggambar ulang agar tidak bertumpuk
    wheelText.innerHTML = ''; 
    
    const numSegments = segments.length;
    const degreePerSegment = 360 / numSegments;
    
    let gradientStr = '';
    segments.forEach((seg, index) => {
        const startDeg = index * degreePerSegment;
        const endDeg = (index + 1) * degreePerSegment;
        gradientStr += `${seg.color} ${startDeg}deg ${endDeg}deg, `;
    });
    wheelSegments.style.background = `conic-gradient(${gradientStr.slice(0, -2)})`;

    segments.forEach((seg, index) => {
        const textEl = document.createElement('div');
        textEl.classList.add('segment-text');
        textEl.innerText = seg.label;
        const rotation = (index * degreePerSegment) + (degreePerSegment / 2) - 90; 
        textEl.style.transform = `rotate(${rotation}deg) translate(80px, -50%)`;
        wheelText.appendChild(textEl);
    });
}

// Fungsi untuk me-render kotak input pengaturan di bawah layar
function renderInputs() {
    segmentInputsContainer.innerHTML = '';
    
    segments.forEach((seg, index) => {
        const row = document.createElement('div');
        row.classList.add('segment-input-row');

        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = "Ketik teks di sini...";
        // Jika label masih ".........", kosongkan kotak input agar user mudah mengetik
        input.value = seg.label === "........." ? "" : seg.label;
        
        // Deteksi setiap ketikan user secara langsung (real-time)
        input.addEventListener('input', (e) => {
            const val = e.target.value.trim();
            segments[index].label = val === "" ? "........." : val;
            initWheel(); // Langsung ubah di roda
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.classList.add('delete-btn');
        deleteBtn.innerText = 'X';
        
        // Logika hapus kotak
        deleteBtn.addEventListener('click', () => {
            if (segments.length > 2) { // Minimal sisakan 2 kotak agar roda bisa berputar
                segments.splice(index, 1);
                renderInputs();
                initWheel();
            } else {
                alert("Minimal harus ada 2 kotak pilihan!");
            }
        });

        row.appendChild(input);
        row.appendChild(deleteBtn);
        segmentInputsContainer.appendChild(row);
    });
}

// Logika Tambah Kotak Pilihan
addSegmentBtn.addEventListener('click', () => {
    if (segments.length >= 20) {
        alert("Maksimal 20 kotak agar roda tidak terlalu penuh!");
        return;
    }
    const randomColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
    segments.push({ label: ".........", color: randomColor });
    renderInputs();
    initWheel();
});

// Putar Roda
function spinWheel() {
    if (isSpinning) return;
    
    // Validasi: pastikan user sudah mengisi setidaknya salah satu teks
    const isAllEmpty = segments.every(seg => seg.label === ".........");
    if (isAllEmpty) {
        alert("Silakan isi teks pilihannya terlebih dahulu di kolom bawah!");
        return;
    }

    isSpinning = true;
    spinBtn.disabled = true; 
    fastBtn.disabled = false; 
    resultDisplay.classList.remove('show'); 
    
    // Disable pengaturan selama berputar
    const inputs = document.querySelectorAll('.segment-input-row input, .delete-btn, .add-btn');
    inputs.forEach(el => el.disabled = true);

    wheel.style.transition = 'transform 5s cubic-bezier(0.1, 0.9, 0.1, 1)';

    const minSpins = 5;
    const randomDegree = Math.floor(Math.random() * 360);
    const totalRotation = (minSpins * 360) + randomDegree;
    
    currentRotation += totalRotation;
    wheel.style.transform = `rotate(${currentRotation}deg)`;
}

// Logika Tombol Cepat
fastBtn.addEventListener('click', () => {
    if (!isSpinning) return;
    currentRotation += 3600; 
    wheel.style.transition = 'transform 5s cubic-bezier(0.1, 0.9, 0.1, 1)';
    wheel.style.transform = `rotate(${currentRotation}deg)`;
});

// Menghitung Hasil Putaran
function calculateResult() {
    const actualRotation = currentRotation % 360;
    const pointerDegree = (360 - actualRotation) % 360;
    
    const degreePerSegment = 360 / segments.length;
    const winningIndex = Math.floor(pointerDegree / degreePerSegment);
    
    const winner = segments[winningIndex].label;

    resultText.innerText = `Kamu mendapatkan: ${winner}`;
    resultDisplay.classList.add('show');
    
    triggerConfetti();
    
    // Enable kembali pengaturan
    const inputs = document.querySelectorAll('.segment-input-row input, .delete-btn, .add-btn');
    inputs.forEach(el => el.disabled = false);
}

// Konfeti
function triggerConfetti() {
    const container = document.getElementById('confetti-container');
    container.innerHTML = ''; 
    
    for (let i = 0; i < 60; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti-piece');
        
        const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
        const left = Math.random() * 100; 
        const animDuration = Math.random() * 2 + 2; 
        const delay = Math.random() * 0.5;

        confetti.style.backgroundColor = color;
        confetti.style.left = `${left}vw`;
        confetti.style.animationDuration = `${animDuration}s`;
        confetti.style.animationDelay = `${delay}s`;

        container.appendChild(confetti);

        setTimeout(() => {
            confetti.remove();
        }, (animDuration + delay) * 1000);
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    initWheel();
    renderInputs(); // Jalankan render input saat halaman dimuat
});

spinBtn.addEventListener('click', spinWheel);

wheel.addEventListener('transitionend', () => {
    isSpinning = false;
    spinBtn.disabled = false; 
    fastBtn.disabled = true; 
    calculateResult();
});

// Reset saat tutup modal
closeBtn.addEventListener('click', () => {
    resultDisplay.classList.remove('show');
    document.getElementById('confetti-container').innerHTML = '';
    currentRotation = 0;
    wheel.style.transition = 'none';
    wheel.style.transform = `rotate(0deg)`;
});
