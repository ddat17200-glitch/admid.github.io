(function () {
  // =======================================================
  // KHU VỰC CẤU HÌNH NHẠC & SỐ ĐIỆN THOẠI NHẬN LƯU BÚT
  // =======================================================
  // Dán link nhạc MP3 trực tiếp của bạn vào dấu nháy bên dưới (VD: 'https://example.com/nhac-ky-yeu.mp3')
  // Hoặc đặt file nhạc cùng thư mục (VD: './nhac-ky-yeu.mp3') rồi điền './nhac-ky-yeu.mp3' vào đây:
  const CUSTOM_MUSIC_URL = 'f:\Tải nguồn\dj\Ran B Music Team - Như Một Người Dưng _ Ran B Remix.m4a';
  // Số điện thoại nhận tin nhắn SMS lưu bút của bạn:
  const HOST_PHONE_NUMBER = '091638341';
  // =======================================================

  const STORAGE_KEY = 'grad_invitation_card_v2';
  const WISHES_KEY = 'grad_invitation_wishes_v2';

  const defaultState = {
    fullName: 'Nguyễn Doãn Đạt',
    nickName: 'Đạt Doãn',
    gradBadge: 'TÂN CỬ NHÂN • LỚP 12A20',
    className: 'Lớp 12A20',
    schoolName: 'THPT Tô Hiến Thành',
    schoolYear: 'NIÊN KHÓA 2024 - 2027',
    inviteMessage: 'Ba năm cấp ba trôi nhanh như một cái chớp mắt. Ngày chụp kỷ yếu sắp đến rồi — tớ rất mong có cậu ở đó, cùng lưu lại khoảnh khắc thanh xuân rực rỡ nhất của chúng mình!',
    eventTitle: 'Buổi chụp ảnh kỷ yếu',
    eventDateTime: '2027-01-31T09:00',
    lunarDate: 'Nhằm ngày 24 tháng 12 năm Bính Ngọ (âm lịch)',
    locationName: 'TRƯỜNG THPT TÔ HIẾN THÀNH',
    locationAddress: 'Thành phố Thanh Hóa, Thanh Hóa',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Tr%C6%B0%E1%BB%9Dng+THPT+T%C3%B4+Hi%E1%BA%BFn+Th%C3%A0nh+Thanh+H%C3%B3a',
    musicUrl: CUSTOM_MUSIC_URL,
    heroPhoto: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80'
  };

  // Kiểm tra tham số URL: nếu mở từ link chia sẻ (?mode=guest) thì khóa chặt quyền sửa
  const urlParams = new URLSearchParams(window.location.search);
  const isGuestLocked = urlParams.get('mode') === 'guest';

  function getSharedDataFromUrl() {
    const encoded = urlParams.get('d');
    if (!encoded) return null;
    try {
      const jsonStr = decodeURIComponent(escape(atob(encoded)));
      return JSON.parse(jsonStr);
    } catch (e) {
      return null;
    }
  }

  let state = loadState();
  let wishes = loadWishes();
  let isEditing = !isGuestLocked;
  let selectedAttendance = 'Mình sẽ đến';
  let uploadedMusicObjectUrl = '';

  function loadState() {
    const urlData = getSharedDataFromUrl();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const localData = saved ? JSON.parse(saved) : {};
      const merged = { ...defaultState, ...localData, ...(urlData || {}) };
      if (CUSTOM_MUSIC_URL && !merged.musicUrl) {
        merged.musicUrl = CUSTOM_MUSIC_URL;
      }
      // Không dùng lại blob URL cũ từ phiên trước vì đã hết hiệu lực
      if (merged.musicUrl && merged.musicUrl.startsWith('blob:')) {
        merged.musicUrl = CUSTOM_MUSIC_URL || '';
      }
      return merged;
    } catch (e) {
      return { ...defaultState, ...(urlData || {}) };
    }
  }

  function saveState() {
    if (isGuestLocked) return;
    try {
      const stateToSave = { ...state };
      if (stateToSave.musicUrl && stateToSave.musicUrl.startsWith('blob:')) {
        stateToSave.musicUrl = '';
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
      triggerSaveBadge();
    } catch (e) {
      showToast('Ảnh quá lớn, không thể lưu bộ nhớ trình duyệt');
    }
  }

  function loadWishes() {
    try {
      const saved = localStorage.getItem(WISHES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  }

  function saveWishes() {
    try {
      localStorage.setItem(WISHES_KEY, JSON.stringify(wishes));
    } catch (e) {}
  }

  let saveBadgeTimer = null;
  function triggerSaveBadge() {
    const badge = document.getElementById('saveBadge');
    if (!badge) return;
    badge.textContent = 'Đang lưu...';
    badge.classList.replace('bg-emerald-600/90', 'bg-amber-500/90');
    clearTimeout(saveBadgeTimer);
    saveBadgeTimer = setTimeout(() => {
      badge.textContent = 'Đã lưu ✓';
      badge.classList.replace('bg-amber-500/90', 'bg-emerald-600/90');
    }, 450);
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toastNotification');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('opacity-0', '-translate-y-2');
    toast.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', '-translate-y-2');
    }, 2600);
  }

  function renderAll() {
    const fieldMap = {
      fieldSchoolYear: 'schoolYear',
      fieldGradBadge: 'gradBadge',
      fieldFullName: 'fullName',
      fieldSchoolName: 'schoolName',
      fieldInviteMessage: 'inviteMessage',
      fieldNickName: 'nickName',
      fieldEventTitle: 'eventTitle',
      fieldLunarDate: 'lunarDate',
      fieldLocationName: 'locationName',
      fieldLocationAddress: 'locationAddress'
    };

    Object.entries(fieldMap).forEach(([elId, key]) => {
      const el = document.getElementById(elId);
      if (el && document.activeElement !== el) {
        el.textContent = state[key];
      }
    });

    document.getElementById('coverHostName').textContent = state.nickName || state.fullName;
    document.getElementById('ribbonName').textContent = (state.fullName || 'NGUYỄN DOÃN ĐẠT').toUpperCase();
    document.getElementById('ribbonSchool').textContent = (state.schoolName || 'THPT TÔ HIẾN THÀNH').toUpperCase();
    document.getElementById('footerFullName').textContent = (state.fullName || 'NGUYỄN DOÃN ĐẠT').toUpperCase();

    const badgeParts = state.gradBadge.split('•');
    const classDisplay = badgeParts.length > 1 ? badgeParts[1].trim() : state.className;
    document.getElementById('footerSubInfo').textContent = `${formatClassLabel(classDisplay)} • ${state.schoolName}`;

    const heroImg = document.getElementById('heroPhotoImg');
    if (heroImg && state.heroPhoto) {
      heroImg.src = state.heroPhoto;
    }

    updateDateDisplay();
    renderWishes();
  }

  function formatClassLabel(raw) {
    if (!raw) return 'Lớp 12A20';
    const cleaned = raw.trim();
    return /^lớp/i.test(cleaned)
      ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase().replace(/([a-z])$/i, m => m.toUpperCase())
      : `Lớp ${cleaned}`;
  }

  const WEEKDAYS_VI = ['CHỦ NHẬT', 'THỨ HAI', 'THỨ BA', 'THỨ TƯ', 'THỨ NĂM', 'THỨ SÁU', 'THỨ BẢY'];

  function parseEventDate() {
    const dt = new Date(state.eventDateTime);
    return isNaN(dt.getTime()) ? new Date('2027-01-31T09:00:00') : dt;
  }

  function updateDateDisplay() {
    const dt = parseEventDate();
    const hours = String(dt.getHours()).padStart(2, '0');
    const minutes = String(dt.getMinutes()).padStart(2, '0');
    const weekday = WEEKDAYS_VI[dt.getDay()];
    const day = String(dt.getDate()).padStart(2, '0');
    const month = String(dt.getMonth() + 1).padStart(2, '0');
    const year = dt.getFullYear();

    document.getElementById('displayTimeWeekday').textContent = `${hours}:${minutes}, ${weekday}`;
    document.getElementById('displayMonth').textContent = month;
    document.getElementById('displayDay').textContent = day;
    document.getElementById('displayYear').textContent = year;
    document.getElementById('coverYearBg').textContent = year;
    document.getElementById('footerYearBg').textContent = year;
  }

  function updateCountdown() {
    const target = parseEventDate().getTime();
    const now = Date.now();
    const diff = Math.max(0, target - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    document.getElementById('cdDays').textContent = String(days).padStart(2, '0');
    document.getElementById('cdHours').textContent = String(hours).padStart(2, '0');
    document.getElementById('cdMinutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('cdSeconds').textContent = String(seconds).padStart(2, '0');
  }

  setInterval(updateCountdown, 1000);

  // =======================================================
  // 0. HIỆU ỨNG CUỘN TỪNG TRANG (SCROLL REVEAL)
  // =======================================================
  const revealTargets = Array.from(
    document.querySelectorAll('#mainCardContent > section, #mainCardContent > footer')
  );
  revealTargets.forEach((el) => el.classList.add('reveal-section'));

  let isEnvelopeOpened = false;
  let revealObserver = null;

  function revealInViewport() {
    if (!isEnvelopeOpened) return;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealTargets.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.9 && rect.bottom > 0) {
        el.classList.add('is-visible');
        if (revealObserver) revealObserver.unobserve(el);
      }
    });
  }

  function initScrollReveal() {
    if ('IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          if (!isEnvelopeOpened) return;
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -35px 0px' }
      );
      revealTargets.forEach((el) => revealObserver.observe(el));
    }
    window.addEventListener('scroll', revealInViewport, { passive: true });
    window.addEventListener('resize', revealInViewport, { passive: true });
  }

  // 1. HIỆU ỨNG MỞ PHONG BÌ & PHÁO KIM TUYẾN
  const envelopeCover = document.getElementById('envelopeCover');
  const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');

  openEnvelopeBtn.addEventListener('click', () => {
    isEnvelopeOpened = true;
    envelopeCover.classList.add('opened');
    launchGoldConfetti(85);
    setTimeout(revealInViewport, 220);
    if (!isMusicPlaying) {
      startBackgroundMusic();
    }
  });

  const confettiCanvas = document.getElementById('confettiCanvas');
  const ctx = confettiCanvas.getContext('2d');
  let particles = [];
  let confettiAnimId = null;

  function resizeConfettiCanvas() {
    confettiCanvas.width = confettiCanvas.offsetWidth || 440;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfettiCanvas);
  resizeConfettiCanvas();

  function launchGoldConfetti(count = 70) {
    resizeConfettiCanvas();
    const colors = ['#C9A96A', '#DFC58E', '#F5F1E8', '#E6C27A', '#FFFFFF'];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * confettiCanvas.width,
        y: -15 - Math.random() * 140,
        w: 5 + Math.random() * 6,
        h: 3 + Math.random() * 4,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.8 + Math.random() * 3.1,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.95
      });
    }
    if (!confettiAnimId) {
      animateConfetti();
    }
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      if (p.y > confettiCanvas.height - 80) {
        p.alpha -= 0.025;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    particles = particles.filter((p) => p.alpha > 0 && p.y < confettiCanvas.height + 20);
    if (particles.length > 0) {
      confettiAnimId = requestAnimationFrame(animateConfetti);
    } else {
      confettiAnimId = null;
    }
  }

  // 2. CHỈNH SỬA TRỰC TIẾP & ĐỔI ẢNH
  document.querySelectorAll('[data-editable="true"]').forEach((el) => {
    el.addEventListener('input', () => {
      if (isGuestLocked || !isEditing) return;
      const field = el.getAttribute('data-field');
      if (!field) return;
      state[field] = el.textContent.trim();

      if (field === 'fullName') {
        const upperName = (state.fullName || 'NGUYỄN DOÃN ĐẠT').toUpperCase();
        document.getElementById('ribbonName').textContent = upperName;
        document.getElementById('footerFullName').textContent = upperName;
      }
      if (field === 'nickName') {
        document.getElementById('coverHostName').textContent = state.nickName || state.fullName;
      }
      if (field === 'schoolName' || field === 'gradBadge') {
        document.getElementById('ribbonSchool').textContent = (state.schoolName || 'THPT TÔ HIẾN THÀNH').toUpperCase();
        const badgeParts = state.gradBadge.split('•');
        const classDisplay = badgeParts.length > 1 ? badgeParts[1].trim() : state.className;
        document.getElementById('footerSubInfo').textContent = `${formatClassLabel(classDisplay)} • ${state.schoolName}`;
      }
      saveState();
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && el.id !== 'fieldInviteMessage') {
        e.preventDefault();
        el.blur();
      }
    });
  });

  const changeHeroPhotoBtn = document.getElementById('changeHeroPhotoBtn');
  const heroPhotoInput = document.getElementById('heroPhotoInput');

  changeHeroPhotoBtn.addEventListener('click', () => {
    if (isGuestLocked || !isEditing) return;
    heroPhotoInput.click();
  });

  heroPhotoInput.addEventListener('change', (e) => {
    if (isGuestLocked) return;
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 900;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const c = canvas.getContext('2d');
        c.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        state.heroPhoto = dataUrl;
        document.getElementById('heroPhotoImg').src = dataUrl;
        saveState();
        showToast('Đã cập nhật ảnh kỷ yếu ✓');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  // 3. CHẾ ĐỘ SỬA <-> CHẾ ĐỘ KHÁCH MỜI (KHÓA QUYỀN SỬA KHI CHIA SẺ)
  function setEditMode(enable) {
    if (isGuestLocked) {
      enable = false;
      document.body.classList.add('guest-locked');
      document.getElementById('mainCardContent').classList.remove('pb-24');
    }

    isEditing = enable;
    document.body.classList.toggle('is-editing', enable);

    document.querySelectorAll('[data-editable="true"]').forEach((el) => {
      el.setAttribute('contenteditable', enable ? 'true' : 'false');
    });

    const editToolbar = document.getElementById('editToolbar');
    const previewToolbar = document.getElementById('previewToolbar');
    const footerToggle = document.getElementById('footerModeToggleBtn');

    if (enable) {
      editToolbar.classList.remove('hidden');
      previewToolbar.classList.add('hidden');
      previewToolbar.classList.remove('flex');
      footerToggle.textContent = '👁️ Chuyển sang chế độ Xem khách mời';
    } else {
      editToolbar.classList.add('hidden');
      previewToolbar.classList.remove('hidden');
      previewToolbar.classList.add('flex');
      footerToggle.textContent = '✏️ Quay lại Chỉnh sửa thiệp';
    }
  }

  document.getElementById('toggleDoneBtn').addEventListener('click', () => {
    setEditMode(false);
    showToast('Đã chuyển sang chế độ xem của khách mời');
  });

  document.getElementById('backToEditBtn').addEventListener('click', () => {
    if (isGuestLocked) return;
    setEditMode(true);
    showToast('Đã bật chế độ chỉnh sửa trực tiếp');
  });

  document.getElementById('footerModeToggleBtn').addEventListener('click', () => {
    if (isGuestLocked) return;
    setEditMode(!isEditing);
  });

  // 4. CÁC MODAL & NÚT CHỈ ĐƯỜNG / LƯU LỊCH / CHIA SẺ
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove('hidden');
    m.classList.add('flex');
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add('hidden');
    m.classList.remove('flex');
  }

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeModal(btn.getAttribute('data-close-modal'));
    });
  });

  ['infoModal', 'dateModal', 'shareModal'].forEach((id) => {
    const modalEl = document.getElementById(id);
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal(id);
    });
  });

  document.getElementById('openInfoModalBtn').addEventListener('click', () => {
    if (isGuestLocked) return;
    document.getElementById('inputFullName').value = state.fullName;
    document.getElementById('inputNickName').value = state.nickName;
    const badgeParts = state.gradBadge.split('•');
    document.getElementById('inputClassName').value = badgeParts.length > 1 ? badgeParts[1].trim() : state.className;
    document.getElementById('inputSchoolName').value = state.schoolName;
    document.getElementById('inputSchoolYear').value = state.schoolYear;
    document.getElementById('inputLocationName').value = state.locationName;
    document.getElementById('inputLocationAddress').value = state.locationAddress;
    document.getElementById('inputMusicUrl').value =
      state.musicUrl && !state.musicUrl.startsWith('blob:') ? state.musicUrl : '';
    document.getElementById('inputMapUrl').value = state.mapUrl || '';
    openModal('infoModal');
  });

  // Chọn file nhạc trực tiếp từ máy trong Modal
  const inputMusicFile = document.getElementById('inputMusicFile');
  if (inputMusicFile) {
    inputMusicFile.addEventListener('change', (e) => {
      if (isGuestLocked) return;
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (uploadedMusicObjectUrl) {
        URL.revokeObjectURL(uploadedMusicObjectUrl);
      }
      uploadedMusicObjectUrl = URL.createObjectURL(file);
      state.musicUrl = uploadedMusicObjectUrl;
      document.getElementById('inputMusicUrl').value = '';
      document.getElementById('musicFileName').textContent = file.name;
      if (isMusicPlaying) {
        stopBackgroundMusic();
        startBackgroundMusic();
      }
      showToast('Đã chọn nhạc từ máy ✓');
    });
  }

  document.getElementById('infoModalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (isGuestLocked) return;
    state.fullName = document.getElementById('inputFullName').value.trim() || defaultState.fullName;
    state.nickName = document.getElementById('inputNickName').value.trim() || state.fullName;
    const cls = document.getElementById('inputClassName').value.trim() || 'LỚP 12A20';
    state.className = cls;
    state.gradBadge = `TÂN CỬ NHÂN • ${cls.toUpperCase()}`;
    state.schoolName = document.getElementById('inputSchoolName').value.trim() || defaultState.schoolName;
    state.schoolYear = document.getElementById('inputSchoolYear').value.trim() || defaultState.schoolYear;
    state.locationName = document.getElementById('inputLocationName').value.trim() || defaultState.locationName;
    state.locationAddress = document.getElementById('inputLocationAddress').value.trim() || defaultState.locationAddress;

    const typedMusicUrl = document.getElementById('inputMusicUrl').value.trim();
    if (typedMusicUrl) {
      state.musicUrl = typedMusicUrl;
      document.getElementById('musicFileName').textContent = 'Đang dùng link nhạc online';
    } else if (!uploadedMusicObjectUrl) {
      state.musicUrl = CUSTOM_MUSIC_URL || '';
    }

    state.mapUrl = document.getElementById('inputMapUrl').value.trim();

    saveState();
    renderAll();
    closeModal('infoModal');
    if (isMusicPlaying) {
      stopBackgroundMusic();
      startBackgroundMusic();
    }
    showToast('Đã cập nhật thông tin thiệp ✓');
  });

  const eventDateTimeInput = document.getElementById('eventDateTimeInput');
  const datePreviewText = document.getElementById('datePreviewText');

  function updateDateModalPreview() {
    const dt = new Date(eventDateTimeInput.value);
    if (isNaN(dt.getTime())) return;
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    const wd = WEEKDAYS_VI[dt.getDay()];
    const d = String(dt.getDate()).padStart(2, '0');
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const y = dt.getFullYear();
    datePreviewText.textContent = `${hh}:${mm}, ${wd} - ${d}/${m}/${y}`;
  }

  eventDateTimeInput.addEventListener('input', updateDateModalPreview);

  function openDatePickerModal() {
    if (isGuestLocked) return;
    eventDateTimeInput.value = state.eventDateTime;
    updateDateModalPreview();
    openModal('dateModal');
  }

  document.getElementById('openDateModalBtn').addEventListener('click', openDatePickerModal);
  document.getElementById('quickDateTrigger').addEventListener('click', () => {
    if (isEditing && !isGuestLocked) openDatePickerModal();
  });

  document.getElementById('dateModalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (isGuestLocked) return;
    if (eventDateTimeInput.value) {
      state.eventDateTime = eventDateTimeInput.value;
      saveState();
      renderAll();
      updateCountdown();
      closeModal('dateModal');
      showToast('Đã cập nhật ngày giờ tập trung ✓');
    }
  });

  // CHỈ ĐƯỜNG TỚI THPT TÔ HIẾN THÀNH, THANH HÓA
  document.getElementById('openMapBtn').addEventListener('click', () => {
    if (state.mapUrl && state.mapUrl.startsWith('http')) {
      window.open(state.mapUrl, '_blank', 'noopener');
    } else {
      const query = encodeURIComponent('Trường THPT Tô Hiến Thành, Thanh Hóa');
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener');
    }
  });

  // LƯU LỊCH (.ics)
  document.getElementById('saveCalendarBtn').addEventListener('click', () => {
    const start = parseEventDate();
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const toICSDate = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ThiepKyYeu//VI',
      'BEGIN:VEVENT',
      `DTSTART:${toICSDate(start)}`,
      `DTEND:${toICSDate(end)}`,
      `SUMMARY:${state.eventTitle} - ${state.fullName}`,
      `LOCATION:${state.locationName} - ${state.locationAddress}`,
      `DESCRIPTION:${state.inviteMessage}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Lich-Ky-Yeu-${state.fullName.replace(/\s+/g, '-')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Đã lưu sự kiện vào lịch của bạn 📅');
  });

  // CHIA SẺ THIỆP (TẠO LINK KHÓA CHỈNH SỬA ?mode=guest)
  function buildGuestShareUrl() {
    const url = new URL(window.location.href.split('?')[0]);
    url.searchParams.set('mode', 'guest');
    try {
      const shareMusic =
        state.musicUrl && !state.musicUrl.startsWith('blob:')
          ? state.musicUrl
          : CUSTOM_MUSIC_URL;
      const sharePayload = {
        fullName: state.fullName,
        nickName: state.nickName,
        gradBadge: state.gradBadge,
        className: state.className,
        schoolName: state.schoolName,
        schoolYear: state.schoolYear,
        inviteMessage: state.inviteMessage,
        eventTitle: state.eventTitle,
        eventDateTime: state.eventDateTime,
        lunarDate: state.lunarDate,
        locationName: state.locationName,
        locationAddress: state.locationAddress,
        mapUrl: state.mapUrl,
        musicUrl: shareMusic
      };
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(sharePayload))));
      if (encoded.length < 1800) {
        url.searchParams.set('d', encoded);
      }
    } catch (e) {}
    return url.toString();
  }

  document.getElementById('shareCardBtn').addEventListener('click', () => {
    document.getElementById('shareCardPreviewTitle').textContent = `Thiệp mời kỷ yếu - ${state.fullName}`;
    document.getElementById('shareUrlInput').value = buildGuestShareUrl();
    document.getElementById('copyFeedback').classList.add('hidden');
    openModal('shareModal');
  });

  document.getElementById('copyShareLinkBtn').addEventListener('click', () => {
    const urlInput = document.getElementById('shareUrlInput');
    urlInput.select();
    urlInput.setSelectionRange(0, 99999);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(urlInput.value).catch(() => {});
    }
    try {
      document.execCommand('copy');
    } catch (err) {}
    document.getElementById('copyFeedback').classList.remove('hidden');
    showToast('Đã sao chép link thiệp chế độ khách mời ✓');
  });

  // 5. LƯU BÚT & GỬI TIN NHẮN SMS TỚI SỐ 091638341
  const attendChoices = document.querySelectorAll('.attend-choice');
  attendChoices.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedAttendance = btn.getAttribute('data-status');
      attendChoices.forEach((b) => {
        if (b === btn) {
          b.className = 'attend-choice py-2.5 px-3 rounded-full text-[12px] font-medium bg-forest text-cream border border-forest shadow-sm transition cursor-pointer';
        } else {
          b.className = 'attend-choice py-2.5 px-3 rounded-full text-[12px] font-medium bg-creamSoft text-ink/75 border border-stone-200 hover:border-forest/50 transition cursor-pointer';
        }
      });
    });
  });

  function sendWishViaSMS(guestName, status, wishText) {
    const smsBody = `[Lưu bút Kỷ yếu] Từ: ${guestName}\nTham dự: ${status}\nLời nhắn: ${wishText}`;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const separator = isIOS ? '&' : '?';
    const smsUri = `sms:${HOST_PHONE_NUMBER}${separator}body=${encodeURIComponent(smsBody)}`;
    window.location.href = smsUri;
  }

  document.getElementById('guestbookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const guestName = document.getElementById('guestNameInput').value.trim();
    const guestWish = document.getElementById('guestWishInput').value.trim();
    if (!guestName) return;

    const finalWish = guestWish || 'Chúc bạn tốt nghiệp thật rực rỡ và thành công nhé!';
    const hostDisplay = state.nickName || state.fullName;

    const thankMsg = document.getElementById('wishThankYouMsg');
    thankMsg.innerHTML = `Cảm ơn <strong>${escapeHtml(guestName)}</strong>! Đang chuyển sang Tin nhắn để gửi lời chúc tới số <strong>${HOST_PHONE_NUMBER}</strong> của <strong>${escapeHtml(hostDisplay)}</strong> ❤️`;
    thankMsg.classList.remove('hidden');

    wishes.unshift({
      name: guestName,
      wish: finalWish,
      status: selectedAttendance,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    });
    saveWishes();
    renderWishes();

    document.getElementById('guestNameInput').value = '';
    document.getElementById('guestWishInput').value = '';
    launchGoldConfetti(45);

    sendWishViaSMS(guestName, selectedAttendance, finalWish);
  });

  function renderWishes() {
    const wrapper = document.getElementById('wishListWrapper');
    const container = document.getElementById('wishListContainer');
    const countEl = document.getElementById('wishCount');
    if (!wishes.length) {
      wrapper.classList.add('hidden');
      return;
    }
    wrapper.classList.remove('hidden');
    countEl.textContent = wishes.length;
    container.innerHTML = wishes.map((item) => `
      <div class="p-2.5 rounded-xl bg-creamSoft/80 border border-stone-100 text-left">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[12px] font-semibold text-forest">${escapeHtml(item.name)}</span>
          <span class="text-[10px] px-2 py-0.5 rounded-full ${item.status === 'Mình sẽ đến' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
            ${escapeHtml(item.status)}
          </span>
        </div>
        <p class="text-[12px] text-ink/80 mt-1 leading-snug">${escapeHtml(item.wish)}</p>
      </div>
    `).join('');
  }

  document.getElementById('toggleWishesBtn').addEventListener('click', (e) => {
    const container = document.getElementById('wishListContainer');
    const isHidden = container.classList.toggle('hidden');
    e.target.textContent = isHidden ? 'Mở rộng' : 'Thu gọn';
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 6. NHẠC NỀN (ƯU TIÊN LINK/FILE NHẠC TÙY CHỈNH, DỰ PHÒNG PIANO WEB AUDIO)
  let customAudioEl = null;
  let audioCtx = null;
  let isMusicPlaying = false;
  let melodyTimer = null;
  let noteStep = 0;

  const pianoNotes = [
    523.25, 659.25, 783.99, 659.25,
    493.88, 587.33, 783.99, 587.33,
    440.00, 523.25, 659.25, 523.25,
    392.00, 493.88, 587.33, 493.88,
    349.23, 440.00, 523.25, 440.00,
    392.00, 493.88, 587.33, 659.25
  ];

  function playSoftPianoNote(freq) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const oscHarmonic = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    oscHarmonic.type = 'triangle';
    oscHarmonic.frequency.setValueAtTime(freq * 2, now);

    const harmonicGain = audioCtx.createGain();
    harmonicGain.gain.setValueAtTime(0.015, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

    osc.connect(gain);
    oscHarmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    oscHarmonic.start(now);
    osc.stop(now + 1.4);
    oscHarmonic.stop(now + 1.4);
  }

  function updateMusicUI() {
    const iconOn = document.getElementById('musicIconOn');
    const iconOff = document.getElementById('musicIconOff');
    const label = document.getElementById('toolbarMusicLabel');
    if (isMusicPlaying) {
      iconOn.classList.remove('hidden');
      iconOff.classList.add('hidden');
      if (label) label.textContent = 'Đang phát';
    } else {
      iconOn.classList.add('hidden');
      iconOff.classList.remove('hidden');
      if (label) label.textContent = 'Nhạc';
    }
  }

  function startFallbackPiano() {
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      isMusicPlaying = true;
      updateMusicUI();

      playSoftPianoNote(pianoNotes[noteStep % pianoNotes.length]);
      noteStep++;

      melodyTimer = setInterval(() => {
        if (!isMusicPlaying) return;
        playSoftPianoNote(pianoNotes[noteStep % pianoNotes.length]);
        noteStep++;
      }, 680);
    } catch (e) {}
  }

  function startBackgroundMusic() {
    const activeMusicUrl = (state.musicUrl || CUSTOM_MUSIC_URL || '').trim();
    if (activeMusicUrl) {
      try {
        if (!customAudioEl || customAudioEl.src !== activeMusicUrl) {
          if (customAudioEl) customAudioEl.pause();
          customAudioEl = new Audio(activeMusicUrl);
          customAudioEl.loop = true;
        }
        const playPromise = customAudioEl.play();
        if (playPromise !== undefined) {
          playPromise.then(() => {
            isMusicPlaying = true;
            updateMusicUI();
          }).catch(() => {
            startFallbackPiano();
          });
        }
        return;
      } catch (e) {
        startFallbackPiano();
        return;
      }
    }
    startFallbackPiano();
  }

  function stopBackgroundMusic() {
    isMusicPlaying = false;
    clearInterval(melodyTimer);
    if (customAudioEl) {
      customAudioEl.pause();
    }
    updateMusicUI();
  }

  function toggleMusic() {
    if (isMusicPlaying) {
      stopBackgroundMusic();
      showToast('Đã tắt nhạc nền');
    } else {
      startBackgroundMusic();
      showToast('Đang phát nhạc nền kỷ yếu 🎵');
    }
  }

  document.getElementById('floatingMusicBtn').addEventListener('click', toggleMusic);
  document.getElementById('toolbarMusicBtn').addEventListener('click', toggleMusic);

  // KHỞI TẠO BAN ĐẦU
  renderAll();
  updateCountdown();
  setEditMode(!isGuestLocked);
  initScrollReveal();
})();
