// ===== Tahun di footer =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Navbar scroll effect =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ===== Hamburger menu =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
});
navLinks.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  })
);

// ===== Format Rupiah =====
const rupiah = (n) => 'Rp' + Number(n).toLocaleString('id-ID');

// ===== Elemen form =====
const paketSelect = document.getElementById('paket');
const durasiInput = document.getElementById('durasi');
const sumPaket = document.getElementById('sumPaket');
const sumDurasi = document.getElementById('sumDurasi');
const sumHarga = document.getElementById('sumHarga');
const sumExtra = document.getElementById('sumExtra');
const sumTotal = document.getElementById('sumTotal');

// Set tanggal minimal = hari ini
const tanggalInput = document.getElementById('tanggal');
if (tanggalInput) {
  const today = new Date().toISOString().split('T')[0];
  tanggalInput.setAttribute('min', today);
}

function hitungEstimasi() {
  const selectedOption = paketSelect.options[paketSelect.selectedIndex];
  const paketName = selectedOption.value === 'Custom' ? 'Belum Dipilih' : selectedOption.value;
  const hargaSatuan = parseInt(selectedOption.getAttribute('data-price')) || 0;

  let durasi = parseInt(durasiInput.value) || 1;
  if (durasi < 1) durasi = 1;
  if (durasi > 24) durasi = 24;

  let biayaExtra = 0;
  if (durasi > 4 && hargaSatuan > 0) {
    biayaExtra = (durasi - 4) * 100000;
  }

  const total = hargaSatuan + biayaExtra;

  sumPaket.textContent = paketName;
  sumDurasi.textContent = durasi + ' jam';
  sumHarga.textContent = rupiah(hargaSatuan);
  sumExtra.textContent = rupiah(biayaExtra);
  sumTotal.textContent = rupiah(total);

  return { paket: paketName, durasi, harga: hargaSatuan, biayaExtra, total };
}

paketSelect.addEventListener('change', hitungEstimasi);
durasiInput.addEventListener('input', hitungEstimasi);
hitungEstimasi();

// ===== Tombol "Pilih Paket" =====
document.querySelectorAll('.select-package').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation(); // cegah toggle <details>
    const namaAlat = btn.dataset.service;
    const harga = btn.dataset.price;

    let found = false;
    for (let i = 0; i < paketSelect.options.length; i++) {
      if (paketSelect.options[i].value === namaAlat) {
        paketSelect.selectedIndex = i;
        found = true;
        break;
      }
    }

    if (!found) {
      const newOption = new Option(namaAlat, namaAlat);
      newOption.setAttribute('data-price', harga);
      paketSelect.add(newOption);
      paketSelect.value = namaAlat;
    }

    hitungEstimasi();
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
  });
});

// ===== Form booking submit =====
const form = document.getElementById('bookingForm');
const modal = document.getElementById('modal');
const summaryText = document.getElementById('summaryText');
const waBtn = document.getElementById('waBtn');
const copyBtn = document.getElementById('copyBtn');
const closeModal = document.getElementById('closeModal');

// ✅ Nomor WhatsApp resmi Faza Media (format internasional tanpa tanda +)
// Link dasar: https://wa.me/6281232072537
const WA_NUMBER = '6281232072537';

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = hitungEstimasi();
  const nama = document.getElementById('nama').value.trim();
  const wa = document.getElementById('whatsapp').value.trim();
  const event = document.getElementById('event').value.trim();
  const tanggal = document.getElementById('tanggal').value;
  const catatan = document.getElementById('catatan').value.trim();

  const ringkasan =
`📋 *BOOKING FAZA MEDIA*
Nama: ${nama}
WhatsApp: ${wa}
Jenis Event: ${event}
Tanggal: ${tanggal}
Paket: ${data.paket}
Durasi: ${data.durasi} jam
Harga Dasar: ${rupiah(data.harga)}
Tambahan: ${rupiah(data.biayaExtra)}
Total Estimasi: ${rupiah(data.total)}
Catatan: ${catatan || '-'}

Mohon konfirmasi jadwalnya. Terima kasih!`;

  summaryText.textContent = ringkasan;
  waBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(ringkasan)}`;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  closeModal.focus();
});

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(summaryText.textContent);
    copyBtn.textContent = 'Tersalin ✓';
    setTimeout(() => (copyBtn.textContent = 'Salin Ringkasan'), 2000);
  } catch {
    const range = document.createRange();
    range.selectNode(summaryText);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    document.execCommand('copy');
    copyBtn.textContent = 'Tersalin ✓';
    setTimeout(() => (copyBtn.textContent = 'Salin Ringkasan'), 2000);
  }
});

function closeModalFn() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}
closeModal.addEventListener('click', closeModalFn);
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModalFn();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('open')) closeModalFn();
});

// ===== Animasi reveal sederhana (dengan fallback) =====
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.section, .price-card, .flow-step, .stat-card, .paket-card').forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
} else {
  document.querySelectorAll('.section, .price-card, .flow-step, .stat-card, .paket-card').forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}

// ===== HERO VIDEO PLAYER =====
const heroPlayer = document.getElementById('heroPlayer');
const camButtons = document.querySelectorAll('.cam-row .cam');

const videoLists = {
  event: [
    'https://www.youtube.com/live/p3NvuW3qAAo?si=Xlii_17i53YE-fXO',
    'https://www.youtube.com/live/kMv72n3INxo?si=-aV8OEoThX7vzJmn',
    'https://www.youtube.com/live/c93pusBiTZc?si=vSezK6aKkhYB8yYZ'
  ],
  islamic: [
    'https://www.youtube.com/live/tiYQYbifkjw?si=tnCakW1kziLDUvzt',
    'https://www.youtube.com/live/YKNHDgJXR0w?si=9VFRMXqYGp7eTIIC',
    'https://www.youtube.com/live/AcqOlhURTeU?si=50Vj6Np5i2TgYV5b'
  ],
  wedding: [
    'https://www.youtube.com/live/V9k1wr94EyY?si=xcqekzMMOYquJfXr',
    'https://www.youtube.com/live/MD0j1PLJts4?si=ls1KMNtOy7uW_nkP',
    'https://www.youtube.com/live/WzPN0CaGGic?si=dEhrEqrUxoW1uEf7'
  ]
};

let activeCategory = 'islamic';
let currentIndex = 0;

function extractVideoId(url) {
  const match = url.match(/(?:youtu\.be\/|v=|\/live\/|\/embed\/)([^?&/]+)/);
  return match ? match[1] : '';
}

function renderThumbnail(videoUrl, showSlideBtns) {
  const videoId = extractVideoId(videoUrl);

  heroPlayer.innerHTML = `
    <img
      src="https://img.youtube.com/vi/${videoId}/maxresdefault.jpg"
      alt="Thumbnail YouTube"
      class="youtube-thumb"
      id="heroThumb"
      onerror="this.onerror=null; this.src='https://img.youtube.com/vi/${videoId}/hqdefault.jpg';"
    />
    <div class="play-button" id="heroPlayBtn" role="button" aria-label="Putar video">
      <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
    </div>
    ${showSlideBtns ? `
      <button class="slide-btn slide-left" id="slideLeft" aria-label="Video sebelumnya">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
      </button>
      <button class="slide-btn slide-right" id="slideRight" aria-label="Video berikutnya">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z"/></svg>
      </button>
    ` : ''}
  `;

  const playBtn = document.getElementById('heroPlayBtn');
  playBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    window.open(videoUrl, '_blank', 'noopener');
  });

  if (showSlideBtns) {
    const leftBtn = document.getElementById('slideLeft');
    const rightBtn = document.getElementById('slideRight');

    leftBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      slideVideo(-1);
    });
    rightBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      slideVideo(1);
    });
  }
}

function slideVideo(step) {
  const list = videoLists[activeCategory];
  if (list.length <= 1) return;
  currentIndex = (currentIndex + step + list.length) % list.length;
  renderThumbnail(list[currentIndex], true);
}

function setActiveCategory(category) {
  activeCategory = category;
  currentIndex = 0;
  camButtons.forEach((b) => {
    b.classList.toggle('active', b.dataset.category === category);
  });
  const list = videoLists[category];
  renderThumbnail(list[0], list.length > 1);
}

camButtons.forEach((btn) => {
  btn.addEventListener('click', () => setActiveCategory(btn.dataset.category));
});

// Inisialisasi
setActiveCategory('islamic');