// ===== NAVIGATION =====
function switchPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const page = document.getElementById('page-' + pageId);
  if (page) page.classList.add('active');
  const navItem = document.querySelector('[data-page="' + pageId + '"]');
  if (navItem) navItem.classList.add('active');
  closeOverlays();
}

function switchReportTab(tabId) {
  document.querySelectorAll('.report-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('#page-reports .ftab').forEach(t => t.classList.remove('active'));
  
  const section = document.getElementById('report-' + tabId);
  if (section) section.classList.add('active');
  
  const tabs = document.querySelectorAll('#page-reports .ftab');
  tabs.forEach(t => {
    if (t.getAttribute('onclick').includes(`'${tabId}'`)) t.classList.add('active');
  });

  // Force chart resize to fix 0x0 canvas issues in hidden tabs
  window.dispatchEvent(new Event('resize'));
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', function(e) {
    e.preventDefault();
    switchPage(this.dataset.page);
  });
});

// ===== SEARCH LOGIC =====
document.getElementById('searchInput').addEventListener('input', function(e) {
  const q = e.target.value.toLowerCase();
  const cat = document.getElementById('catFilter').value;
  applyFilters(q, cat);
});

document.getElementById('catFilter').addEventListener('change', function(e) {
  const cat = e.target.value;
  const q = document.getElementById('searchInput').value.toLowerCase();
  applyFilters(q, cat);
});

// ===== PROPOSAL LOGIC (DEVELOPMENT MODULE) =====
const proposeInput = document.getElementById('proposeInput');
if (proposeInput) {
  proposeInput.addEventListener('input', function(e) {
    handleProposeInput(e.target.value);
  });
}

function handleProposeInput(val) {
  const q = val.toLowerCase();
  const suggestions = document.getElementById('smartSuggestions');
  const carousel = document.getElementById('suggestionCarousel');
  
  if (q.length > 1) {
    const matches = courses.filter(c => c.title.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q)).slice(0, 5);
    if (matches.length > 0) {
      suggestions.style.display = 'block';
      carousel.innerHTML = matches.map(c => `
        <div class="carousel-item">
          <div class="match-badge">${(Math.random() * 20 + 80).toFixed(0)}% Match</div>
          <div class="ci-thumb" style="background:${c.bg}"><i class="fas fa-graduation-cap"></i></div>
          <div class="ci-info" style="flex:1;">
            <div class="ci-title">${c.title}</div>
            <div style="font-size: 11px; opacity: 0.6; color: #fff; margin-bottom: 8px;">${c.cat}</div>
            <button class="btn-continue" style="padding: 4px 8px; font-size: 10px; background: rgba(255,255,255,0.2); color: #fff; border: 1px solid rgba(255,255,255,0.3);" 
                    onclick="addToPath('${c.title}')">
              <i class="fas fa-plus"></i> Thêm vào lộ trình
            </button>
          </div>
        </div>
      `).join('');
    } else {
      suggestions.style.display = 'block';
      carousel.innerHTML = `<div style="padding: 20px; font-size: 14px; color: #fff; opacity: 0.7;">Không tìm thấy khóa học sẵn có. Hãy gửi đề xuất mới!</div>`;
    }
  } else {
    suggestions.style.display = 'none';
  }
}

function selectTrendingChip(text) {
  const input = document.getElementById('proposeInput');
  if (input) {
    input.value = text;
    handleProposeInput(text);
    input.focus();
  }
}

function addToPath(title) {
  alert(`Đã thêm "${title}" vào lộ trình học tập cá nhân của bạn!`);
  // Simulated logic to close suggestions
  document.getElementById('smartSuggestions').style.display = 'none';
  document.getElementById('proposeInput').value = '';
}

function submitNewProposal() {
  const title = document.getElementById('propTitle').value;
  const reason = document.getElementById('propReason').value;
  if (!title || !reason) {
    alert('Vui lòng nhập đầy đủ thông tin!');
    return;
  }
  
  const table = document.getElementById('proposalTrackingTable');
  const newRow = document.createElement('tr');
  newRow.style.borderBottom = '1px solid var(--border)';
  newRow.innerHTML = `
    <td style="padding: 14px; font-weight: 600;">${title}</td>
    <td style="padding: 14px;">${new Date().toLocaleDateString('vi-VN')}</td>
    <td style="padding: 14px;"><span style="color: var(--text2);"><i class="fas fa-clock"></i> Chờ quản lý duyệt</span></td>
    <td style="padding: 14px;"><span class="status-badge pending">Đang phân luồng</span></td>
    <td style="padding: 14px; text-align: right; font-size: 11px; color: var(--text2);">Vừa gửi</td>
  `;
  table.prepend(newRow);
  
  document.getElementById('proposalModal').classList.remove('active');
  document.getElementById('propTitle').value = '';
  document.getElementById('propReason').value = '';
  
  alert('Đề xuất mới đã được gửi đi! Hệ thống đã phân luồng thông báo đến Quản lý trực tiếp và Admin đào tạo.');
}


function applyFilters(q, cat) {
  const filtered = courses.filter(c => {
    const matchesQ = c.title.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q);
    const matchesCat = cat === 'all' || c.cat === cat;
    return matchesQ && matchesCat;
  });
  renderFilteredCourses(filtered);
}

function renderCourseCard(c) {
  return `
    <div class="course-card" onclick="switchPage('course-view')" style="cursor: pointer;">
      <div class="cc-thumb" style="background:${c.bg}">
        <i class="${c.icon}"></i>
        ${c.badge ? `<div class="cc-badge ${c.mandatory ? 'mandatory' : ''}">${c.badge}</div>` : ''}
      </div>
      <div class="cc-body">
        <div class="cc-cat">${c.cat}</div>
        <div class="cc-title">${c.title}</div>
        <div class="cc-meta">
          <span><i class="fas fa-clock"></i> ${c.duration}</span>
          <span><i class="fas fa-users"></i> ${c.students.toLocaleString()}</span>
        </div>
        ${c.progress > 0 ? `
          <div class="cc-progress"><div class="cc-progress-fill" style="width:${c.progress}%"></div></div>
          <div class="cc-footer"><span style="color:var(--accent);font-size:12px;font-weight:600">${c.progress}% hoàn thành</span><span class="cc-rating"><i class="fas fa-star"></i> ${c.rating}</span></div>
        ` : `
          <div class="cc-footer"><span style="color:var(--text2);font-size:12px">Chưa bắt đầu</span><span class="cc-rating"><i class="fas fa-star"></i> ${c.rating}</span></div>
        `}
      </div>
    </div>
  `;
}

function renderFilteredCourses(data) {
  const grid = document.getElementById('courseGrid');
  if (!grid) return;
  
  const groups = data.reduce((acc, c) => {
    if (!acc[c.cat]) acc[c.cat] = [];
    acc[c.cat].push(c);
    return acc;
  }, {});

  grid.innerHTML = Object.keys(groups).map(cat => `
    <div class="course-group-header" style="grid-column: 1 / -1; margin: 24px 0 12px; display: flex; align-items: center; gap: 12px;">
      <h2 style="font-size: 18px; font-weight: 800; color: var(--text);">${cat}</h2>
      <div style="flex: 1; height: 1px; background: var(--border);"></div>
      <span style="font-size: 12px; color: var(--text2); font-weight: 600;">${groups[cat].length} bài học</span>
    </div>
    ${groups[cat].map(c => renderCourseCard(c)).join('')}
  `).join('');
}

// ===== SIDEBAR TOGGLE =====
document.getElementById('sidebarToggle').addEventListener('click', function() {
  document.getElementById('sidebar').classList.toggle('collapsed');
});
document.getElementById('mobileToggle').addEventListener('click', function() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('show');
});

// ===== THEME TOGGLE =====
const themeBtn = document.getElementById('themeToggle');
themeBtn.addEventListener('click', function() {
  document.body.classList.toggle('dark-mode');
  const icon = this.querySelector('i');
  if (document.body.classList.contains('dark-mode')) {
    icon.className = 'fas fa-sun';
  } else {
    icon.className = 'fas fa-moon';
  }
});

// ===== NOTIFICATIONS =====
document.getElementById('notifBtn').addEventListener('click', function(e) {
  e.stopPropagation();
  document.getElementById('notifPanel').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('show');
});
function toggleNotif() {
  document.getElementById('notifPanel').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('show');
}
function closeOverlays() {
  document.getElementById('notifPanel').classList.remove('open');
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}

// ===== FILTER TABS =====
document.querySelectorAll('.ftab').forEach(tab => {
  tab.addEventListener('click', function() {
    this.closest('.filter-tabs').querySelectorAll('.ftab').forEach(t => t.classList.remove('active'));
    this.classList.add('active');
  });
});

// ===== COURSES DATA (Categorized) =====
const courses = [
  // GROUP: ONBOARDING
  { title: 'Chào mừng thành viên mới MHC', cat: 'Onboarding', icon: 'fas fa-handshake', bg: 'linear-gradient(135deg,#00b4db,#0083b0)', rating: 5.0, students: 120, duration: '1h', progress: 0, badge: 'Bắt buộc', mandatory: true },
  { title: 'Văn hóa & Giá trị cốt lõi MHC', cat: 'Onboarding', icon: 'fas fa-heart', bg: 'linear-gradient(135deg,#ff9966,#ff5e62)', rating: 4.9, students: 120, duration: '2h', progress: 0, badge: 'Bắt buộc', mandatory: true },
  { title: 'Quy trình vận hành & Nội quy', cat: 'Onboarding', icon: 'fas fa-book', bg: 'linear-gradient(135deg,#56ab2f,#a8e063)', rating: 4.8, students: 120, duration: '3h', progress: 0, badge: 'Bắt buộc', mandatory: true },
  { title: 'Hệ thống công cụ & Bảo mật', cat: 'Onboarding', icon: 'fas fa-shield-alt', bg: 'linear-gradient(135deg,#1e3a8a,#3b82f6)', rating: 4.7, students: 120, duration: '4h', progress: 0, badge: 'Bắt buộc', mandatory: true },

  // GROUP: KỸ THUẬT & DỰ ÁN
  { title: 'Quản lý Dự án EPC (Dầu khí & Năng lượng)', cat: 'Dầu khí (Oil & Gas)', icon: 'fas fa-chart-line', bg: 'linear-gradient(135deg,#667eea,#764ba2)', rating: 4.8, students: 456, duration: '12h', progress: 60, badge: 'Bắt buộc', mandatory: true },
  { title: 'Giám sát Chất lượng Công trình Dân dụng', cat: 'Xây dựng DD & CN', icon: 'fas fa-search', bg: 'linear-gradient(135deg,#4facfe,#00f2fe)', rating: 4.9, students: 891, duration: '20h', progress: 20, badge: null, mandatory: false },
  { title: 'Ứng dụng BIM trong Thi công', cat: 'Vận hành & Hệ thống', icon: 'fas fa-cube', bg: 'linear-gradient(135deg,#134e5e,#71b280)', rating: 4.7, students: 2100, duration: '8h', progress: 80, badge: null, mandatory: false },
  { title: 'Tiêu chuẩn Thiết kế Kỹ thuật (FEED)', cat: 'Dầu khí (Oil & Gas)', icon: 'fas fa-ruler-combined', bg: 'linear-gradient(135deg,#f7971e,#ffd200)', rating: 4.5, students: 1240, duration: '4h', progress: 35, badge: 'Bắt buộc', mandatory: true },
  { title: 'Quy trình Nghiệm thu Xây lắp Công nghiệp', cat: 'Xây dựng DD & CN', icon: 'fas fa-tasks', bg: 'linear-gradient(135deg,#373b44,#4286f4)', rating: 4.6, students: 678, duration: '10h', progress: 10, badge: null, mandatory: false },

  // GROUP: AN TOÀN & QHSE
  { title: 'Kiểm soát An toàn HSE trên Công trường', cat: 'QHSE & ESG', icon: 'fas fa-hard-hat', bg: 'linear-gradient(135deg,#f093fb,#f5576c)', rating: 4.7, students: 234, duration: '6h', progress: 75, badge: null, mandatory: false },
  { title: 'Quản trị Rủi ro Dự án Điện gió', cat: 'Xây dựng DD & CN', icon: 'fas fa-wind', bg: 'linear-gradient(135deg,#11998e,#38ef7d)', rating: 4.8, students: 312, duration: '8h', progress: 0, badge: null, mandatory: false },

  // GROUP: KINH DOANH & QUẢN LÝ
  { title: 'Quản lý Hợp đồng FIDIC', cat: 'Vận hành & Hệ thống', icon: 'fas fa-file-contract', bg: 'linear-gradient(135deg,#fc4a1a,#f7b733)', rating: 4.7, students: 512, duration: '8h', progress: 0, badge: null, mandatory: false },
  { title: 'Chiến lược Mua sắm & Lựa chọn Nhà thầu phụ', cat: 'Cung ứng & Mua sắm', icon: 'fas fa-file-invoice-dollar', bg: 'linear-gradient(135deg,#c94b4b,#4b134f)', rating: 4.9, students: 345, duration: '14h', progress: 60, badge: null, mandatory: false },
  { title: 'Phân tích Hiệu quả Đầu tư Dự án', cat: 'Đầu tư & Kinh doanh', icon: 'fas fa-coins', bg: 'linear-gradient(135deg,#2c3e50,#bdc3c7)', rating: 4.6, students: 180, duration: '10h', progress: 0, badge: 'Mới', mandatory: false },

  // GROUP: KỸ NĂNG MỀM (New)
  { title: 'Kỹ năng Giao tiếp & Làm việc nhóm', cat: 'Kỹ năng mềm', icon: 'fas fa-comments', bg: 'linear-gradient(135deg,#e94e77,#d68189)', rating: 4.9, students: 1500, duration: '4h', progress: 0, badge: null, mandatory: false },
  { title: 'Tư duy Giải quyết vấn đề đột phá', cat: 'Kỹ năng mềm', icon: 'fas fa-lightbulb', bg: 'linear-gradient(135deg,#f9d423,#ff4e50)', rating: 4.8, students: 920, duration: '6h', progress: 0, badge: null, mandatory: false },
];

function renderCourses() {
  renderFilteredCourses(courses);
}
renderCourses();

// ===== LEARNING PATHS =====
const paths = [
  { 
    title: 'Lộ trình Hội nhập Chuyên nghiệp', 
    sub: '4 Giai đoạn • 12 Khóa học • 30 Ngày', 
    icon: '🏢', 
    bg: 'linear-gradient(135deg, #0f172a, #1e3a8a)', 
    progress: 25, 
    steps: [
      'GĐ 1: Chào mừng & Văn hóa (Tuần 1)',
      'GĐ 2: Quy trình & Hệ thống (Tuần 2)',
      'GĐ 3: Kỹ năng Chuyên môn (Tuần 3)',
      'GĐ 4: Thử thách & Hòa nhập (Tuần 4)'
    ], 
    done: 1 
  },

  { title: 'Chỉ huy trưởng Công trình', sub: '5 khóa học • ~40 giờ', icon: '🏗️', bg: 'linear-gradient(135deg,#11998e,#38ef7d)', progress: 65, steps: ['An toàn thi công','Quản lý tiến độ','Kiểm soát chi phí','Quản lý thầu phụ','Nghiệm thu bàn giao'], done: 4 },
  { title: 'Quản lý Dự án Điện Gió', sub: '5 khóa học • ~32 giờ', icon: '🌬️', bg: 'linear-gradient(135deg,#373b44,#4286f4)', progress: 30, steps: ['Khảo sát địa chất','Thiết kế móng','Lắp đặt Turbine','Đấu nối điện','Vận hành bảo trì'], done: 1 },
  { title: 'Chuyên viên HSE Nâng cao', sub: '5 khóa học • ~56 giờ', icon: '⛑️', bg: 'linear-gradient(135deg,#c94b4b,#4b134f)', progress: 45, steps: ['Quy chuẩn HSE','Nhận diện rủi ro','Sơ cấp cứu','Điều tra sự cố','Môi trường thi công'], done: 3 },
  { title: 'Kỹ sư QA/QC Công nghiệp', sub: '5 khóa học • ~80 giờ', icon: '🔍', bg: 'linear-gradient(135deg,#667eea,#764ba2)', progress: 20, steps: ['Đọc bản vẽ','Tiêu chuẩn vật liệu','Kiểm tra mối hàn','Nghiệm thu thiết bị','Hồ sơ chất lượng'], done: 1 },
];

function renderPaths() {
  const grid = document.getElementById('pathsGrid');
  grid.innerHTML = paths.map(p => `
    <div class="path-card">
      <div class="path-header">
        <div class="path-icon" style="background:${p.bg}">${p.icon}</div>
        <div><div class="path-title">${p.title}</div><div class="path-sub">${p.sub}</div></div>
      </div>
      <div class="path-steps">
        ${p.steps.slice(0, 4).map((s, i) => `
          <div class="path-step">
            <div class="step-dot ${i < p.done ? 'done' : i === p.done ? 'active' : 'todo'}">
              ${i < p.done ? '<i class="fas fa-check" style="font-size:9px"></i>' : i + 1}
            </div>
            <span style="color:${i < p.done ? 'var(--green)' : i === p.done ? 'var(--text)' : 'var(--text2)'};font-size:13px">${s}</span>
          </div>
        `).join('')}
        ${p.steps.length > 4 ? `<div style="font-size:12px;color:var(--text2);padding-left:30px">+${p.steps.length - 4} bước nữa...</div>` : ''}
      </div>
      <div class="path-progress-section">
        <div class="progress-bar" style="flex:1"><div class="progress-fill" style="width:${p.progress}%"></div></div>
        <div class="path-pct">${p.progress}%</div>
      </div>
    </div>
  `).join('');
}
renderPaths();

// ===== LEADERBOARD =====
const lbData = [
  { rank: 1, name: 'Trần Hương', dept: 'P. Marketing Truyền thông', xp: 2840, av: 'TH', color: '#ffd700' },
  { rank: 2, name: 'Minh Đức', dept: 'P. Dự án Oil & Gas', xp: 2510, av: 'MĐ', color: '#c0c0c0' },
  { rank: 3, name: 'Lan Anh', dept: 'P. Nhân sự Hành chính', xp: 2290, av: 'LA', color: '#cd7f32' },
  { rank: 4, name: 'Quốc Bảo', dept: 'Ban QHSE', xp: 1980, av: 'QB', color: '#6366f1' },
  { rank: 5, name: 'Thu Hà', dept: 'P. Kinh doanh DD & CN', xp: 1760, av: 'TH', color: '#10b981' },
  { rank: 6, name: 'Văn Long', dept: 'P. Cơ điện', xp: 1540, av: 'VL', color: '#f59e0b' },
  { rank: 7, name: 'Bích Ngọc', dept: 'P. Tài chính Kế toán', xp: 1380, av: 'BN', color: '#ef4444' },
  { rank: 8, name: 'Nguyễn Thành', dept: 'P. Năng lượng tái tạo', xp: 1240, av: 'NT', color: '#818cf8', isMe: true },
  { rank: 9, name: 'Hải Nam', dept: 'P. Cung ứng Vật tư', xp: 1100, av: 'HN', color: '#a855f7' },
  { rank: 10, name: 'Phương Linh', dept: 'Ban ESG', xp: 980, av: 'PL', color: '#06b6d4' },
];

function renderLeaderboard() {
  const c = document.getElementById('lbContainer');
  const maxXp = lbData[0].xp;
  c.innerHTML = lbData.map(u => `
    <div class="lb-full-item ${u.rank <= 3 ? 'top3' : ''} ${u.isMe ? 'me' : ''}">
      <div class="lbf-rank">${u.rank <= 3 ? ['🥇','🥈','🥉'][u.rank-1] : '#' + u.rank}</div>
      <div class="lbf-avatar" style="background:${u.color}">${u.av}</div>
      <div class="lbf-info">
        <div class="lbf-name">${u.name} ${u.isMe ? '<span class="you-tag">Bạn</span>' : ''}</div>
        <div class="lbf-dept">${u.dept}</div>
      </div>
      <div class="lbf-bar">
        <div class="progress-bar"><div class="progress-fill" style="width:${Math.round(u.xp/maxXp*100)}%"></div></div>
      </div>
      <div class="lbf-xp">${u.xp.toLocaleString()} XP</div>
    </div>
  `).join('');
}
renderLeaderboard();

// ===== ACHIEVEMENTS =====
const achievements = [
  { icon: '🔥', name: 'Chuỗi 10 ngày', desc: 'Học liên tiếp 10 ngày', date: '20/04/2026', locked: false },
  { icon: '🎓', name: 'Tốt nghiệp đầu tiên', desc: 'Hoàn thành khóa học đầu tiên', date: '10/03/2026', locked: false },
  { icon: '⚡', name: 'Tốc độ ánh sáng', desc: 'Hoàn thành 3 khóa trong 1 tuần', date: '05/04/2026', locked: false },
  { icon: '🏆', name: 'Top 10 tháng', desc: 'Lọt top 10 bảng xếp hạng', date: '29/04/2026', locked: false },
  { icon: '📜', name: 'Nhà sưu tập', desc: 'Đạt 5 chứng chỉ', date: '22/04/2026', locked: false },
  { icon: '🌟', name: 'Xuất sắc', desc: 'Điểm quiz đạt 100% lần đầu', date: null, locked: false },
  { icon: '🚀', name: 'Bứt tốc', desc: 'Hoàn thành lộ trình đầu tiên', date: null, locked: true },
  { icon: '💎', name: 'Huyền thoại', desc: 'Đạt 5000 XP', date: null, locked: true },
];

function renderAchievements() {
  const c = document.getElementById('achievementsContainer');
  c.innerHTML = achievements.map(a => `
    <div class="ach-card ${a.locked ? 'locked' : ''}">
      <div class="ach-icon">${a.icon}</div>
      <div class="ach-name">${a.name}</div>
      <div class="ach-desc">${a.desc}</div>
      ${a.date ? `<div class="ach-date"><i class="fas fa-check-circle"></i> ${a.date}</div>` : ''}
      ${a.locked ? '<div style="font-size:11px;color:var(--text2);margin-top:8px"><i class="fas fa-lock"></i> Chưa mở khóa</div>' : ''}
    </div>
  `).join('');
}
renderAchievements();

// ===== SKILLS =====
function renderSkills() {
  const skills = [
    { name: 'Quản lý Tiến độ', level: 72, color: '#6366f1' },
    { name: 'Ứng dụng BIM 3D/4D', level: 85, color: '#10b981' },
    { name: 'Tiêu chuẩn HSE', level: 68, color: '#f59e0b' },
    { name: 'Quản lý Hợp đồng FIDIC', level: 45, color: '#3b82f6' },
    { name: 'Kiểm soát Chi phí', level: 60, color: '#a855f7' },
    { name: 'Giám sát QA/QC', level: 35, color: '#ef4444' },
  ];
  const c = document.getElementById('skillsContainer');
  c.innerHTML = skills.map(s => `
    <div class="skill-card">
      <div class="skill-name"><span>${s.name}</span><span class="skill-level">${s.level}%</span></div>
      <div class="progress-bar"><div class="progress-fill" style="width:${s.level}%;background:${s.color}"></div></div>
      <div style="font-size:12px;color:var(--text2);margin-top:8px">${s.level >= 80 ? '🏆 Thành thạo' : s.level >= 60 ? '📈 Đang phát triển' : s.level >= 40 ? '📚 Cơ bản' : '🌱 Mới bắt đầu'}</div>
    </div>
  `).join('');
}
renderSkills();

// ===== LIVE SESSIONS =====
function renderLive() {
  const sessions = [
    { title: 'Workshop: Áp dụng FIDIC trong DA Năng lượng', instructor: 'Nguyễn Văn A', time: 'Hôm nay 15:00', bg: 'linear-gradient(135deg,#11998e,#38ef7d)', live: true },
    { title: 'Webinar: Cập nhật Tiêu chuẩn Thi công Điện gió ngoài khơi', instructor: 'Trần Thị B', time: 'Ngày mai 09:00', bg: 'linear-gradient(135deg,#667eea,#764ba2)', live: false },
    { title: 'Q&A: Xử lý sự cố an toàn tại Giàn khoan', instructor: 'Lê Văn C', time: '05/05/2026 14:00', bg: 'linear-gradient(135deg,#373b44,#4286f4)', live: false },
  ];
  const c = document.getElementById('liveContainer');
  c.innerHTML = sessions.map(s => `
    <div class="live-card">
      <div class="live-thumb" style="background:${s.bg}">
        <i class="fas fa-video" style="font-size:40px;color:rgba(255,255,255,0.8)"></i>
        ${s.live ? '<div class="live-badge"><i class="fas fa-circle" style="font-size:8px"></i> LIVE</div>' : ''}
      </div>
      <div class="live-body">
        <div style="font-size:15px;font-weight:700;margin-bottom:8px">${s.title}</div>
        <div style="font-size:13px;color:var(--text2);margin-bottom:4px"><i class="fas fa-user"></i> ${s.instructor}</div>
        <div style="font-size:13px;color:var(--text2);margin-bottom:16px"><i class="fas fa-clock"></i> ${s.time}</div>
        <button class="btn-primary" style="width:100%;justify-content:center">${s.live ? '<i class="fas fa-play"></i> Tham gia ngay' : '<i class="fas fa-calendar-plus"></i> Đăng ký'}</button>
      </div>
    </div>
  `).join('');
}
renderLive();

// ===== CHARTS =====
const chartDefaults = {
  responsive: true,
  plugins: { legend: { labels: { color: '#64748B', font: { family: 'Inter', size: 12 } } } },
  scales: {
    x: { ticks: { color: '#64748B' }, grid: { color: '#E2E8F0' } },
    y: { ticks: { color: '#64748B' }, grid: { color: '#E2E8F0' } }
  }
};

// Activity chart
new Chart(document.getElementById('activityChart'), {
  type: 'line',
  data: {
    labels: ['T2','T3','T4','T5','T6','T7','CN'],
    datasets: [{
      label: 'Phút học',
      data: [45, 90, 30, 120, 60, 80, 0],
      borderColor: '#1A4DA0', backgroundColor: 'rgba(26,77,160,0.08)',
      borderWidth: 2.5, fill: true, tension: 0.4, pointBackgroundColor: '#1A4DA0',
      pointRadius: 4, pointHoverRadius: 6
    }]
  },
  options: { ...chartDefaults }
});

// Skill radar
new Chart(document.getElementById('skillChart'), {
  type: 'radar',
  data: {
    labels: ['Tiến độ','BIM','HSE','FIDIC','Chi phí','QA/QC'],
    datasets: [{
      label: 'Kỹ năng của tôi',
      data: [72, 85, 68, 45, 60, 35],
      borderColor: '#1A4DA0', backgroundColor: 'rgba(26,77,160,0.1)',
      borderWidth: 2, pointBackgroundColor: '#F5A000', pointRadius: 4
    }]
  },
  options: {
    responsive: true,
    plugins: { legend: { labels: { color: '#64748B' } } },
    scales: { r: { ticks: { color: '#64748B', backdropColor: 'transparent' }, grid: { color: '#E2E8F0' }, pointLabels: { color: '#1A202C', font: { size: 12, weight: '600' } }, min: 0, max: 100 } }
  }
});

// Report chart 1: Monthly Trend
new Chart(document.getElementById('reportChart1'), {
  type: 'line',
  data: {
    labels: ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'],
    datasets: [
      {
        label: 'Hoàn thành Thực tế',
        data: [45, 62, 58, 89, 72, 95, 110, 115, 125, 140, 155, 170],
        borderColor: '#1A4DA0', backgroundColor: 'rgba(26,77,160,0.1)',
        borderWidth: 3, fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#1A4DA0'
      },
      {
        label: 'Mục tiêu Kế hoạch',
        data: [40, 55, 65, 80, 80, 90, 100, 110, 120, 130, 140, 150],
        borderColor: '#F5A000', borderDash: [5, 5],
        borderWidth: 2, fill: false, tension: 0.1, pointRadius: 0
      }
    ]
  },
  options: {
    ...chartDefaults,
    plugins: { legend: { position: 'bottom' } }
  }
});

// Report chart 2
new Chart(document.getElementById('reportChart2'), {
  type: 'doughnut',
  data: {
    labels: ['Khối Đầu tư & PT','Khối DA DD & CN','Khối DA Oil & Gas','Khối Cung ứng','Khối Vận hành'],
    datasets: [{
      data: [28, 22, 18, 15, 17],
      backgroundColor: ['#1A4DA0','#27AE60','#F5A000','#E53535','#2E6BD4'],
      borderWidth: 0
    }]
  },
  options: { responsive: true, plugins: { legend: { position: 'right', labels: { color: '#64748B', padding: 16 } } } }
});

// BOD Chart 1: Budget vs Performance
new Chart(document.getElementById('bodChartBudget'), {
  type: 'bar',
  data: {
    labels: ['Khối Đầu tư & PT','Khối DA DD & CN','Khối DA Oil & Gas','Khối Cung ứng','Khối Vận hành'],
    datasets: [
      {
        label: 'Ngân sách (Triệu VNĐ)',
        data: [450, 320, 210, 150, 70],
        backgroundColor: '#1A4DA0',
        borderRadius: 4
      },
      {
        label: 'Doanh thu/Hiệu suất tăng thêm (Triệu VNĐ)',
        data: [850, 600, 390, 200, 110],
        backgroundColor: '#27AE60',
        borderRadius: 4
      }
    ]
  },
  options: { ...chartDefaults, scales: { y: { beginAtZero: true, grid: { color: '#E2E8F0' } }, x: { grid: { color: '#E2E8F0' } } } }
});

// BOD Chart 2: Goals
new Chart(document.getElementById('bodChartGoals'), {
  type: 'radar',
  data: {
    labels: ['Tối ưu Chi phí', 'Chất lượng Công trình', 'Năng lực Cạnh tranh', 'Đổi mới Sáng tạo', 'Gắn kết Nhân viên'],
    datasets: [{
      label: 'Đáp ứng Mục tiêu (Target vs Actual)',
      data: [85, 92, 78, 65, 88],
      borderColor: '#F5A000', backgroundColor: 'rgba(245,160,0,0.2)',
      borderWidth: 2, pointBackgroundColor: '#F5A000'
    }]
  },
  options: {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { r: { ticks: { display: false }, grid: { color: '#E2E8F0' }, pointLabels: { color: '#64748B', font: { size: 11, weight: '600' } }, min: 0, max: 100 } }
  }
});

// Skills Radar Chart for Skills Page
new Chart(document.getElementById('skillsRadarChart'), {
  type: 'radar',
  data: {
    labels: ['PM', 'HSE', 'BIM', 'FIDIC', 'Soft Skills'],
    datasets: [{
      label: 'Năng lực hiện tại',
      data: [80, 75, 40, 65, 90],
      borderColor: '#1A4DA0', backgroundColor: 'rgba(26,77,160,0.2)',
      pointBackgroundColor: '#1A4DA0'
    }]
  },
  options: {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: { r: { min: 0, max: 100, ticks: { display: false } } }
  }
});


// Compliance Chart (Horizontal Bar)
new Chart(document.getElementById('complianceChart'), {
  type: 'bar',
  data: {
    labels: ['Oil & Gas', 'DD & CN', 'Cung ứng', 'Vận hành', 'Hành chính'],
    datasets: [{
      label: 'Tỉ lệ tuân thủ (%)',
      data: [98, 85, 92, 70, 65],
      backgroundColor: ['#1e3a8a', '#1e40af', '#3b82f6', '#93c5fd', '#dbeafe'],
      borderRadius: 6
    }]
  },
  options: {
    ...chartDefaults,
    indexAxis: 'y',
    scales: { x: { max: 100, grid: { color: '#E2E8F0' } }, y: { grid: { display: false } } }
  }
});

// L1 Rating Chart
new Chart(document.getElementById('l1RatingChart'), {
  type: 'bar',
  data: {
    labels: ['Giảng viên', 'Nội dung', 'Tài liệu', 'Nền tảng', 'Hỗ trợ'],
    datasets: [{
      label: 'Điểm đánh giá (1-5)',
      data: [4.9, 4.8, 4.5, 4.7, 4.6],
      backgroundColor: 'rgba(26,77,160,0.8)', borderRadius: 5
    }]
  },
  options: { ...chartDefaults, scales: { y: { max: 5 } } }
});

// L2 Comparison Chart
new Chart(document.getElementById('l2ComparisonChart'), {
  type: 'bar',
  data: {
    labels: ['EPC Project Mgmt', 'HSE Advanced', 'FIDIC Contracts', 'BIM 4D', 'PowerBI'],
    datasets: [
      { label: 'Pre-test', data: [45, 38, 30, 42, 25], backgroundColor: 'rgba(148,163,184,0.5)', borderRadius: 4 },
      { label: 'Post-test', data: [88, 92, 85, 82, 78], backgroundColor: '#1A4DA0', borderRadius: 4 }
    ]
  },
  options: chartDefaults
});

// L3 Stakeholder Chart
new Chart(document.getElementById('l3StakeholderChart'), {
  type: 'radar',
  data: {
    labels: ['Kỹ năng', 'Thái độ', 'Ứng dụng', 'Truyền đạt', 'Giải quyết vđ'],
    datasets: [
      { label: 'Tự đánh giá', data: [90, 85, 75, 80, 70], borderColor: '#1A4DA0', backgroundColor: 'rgba(26,77,160,0.1)' },
      { label: 'Quản lý đánh giá', data: [85, 90, 80, 75, 85], borderColor: '#F5A000', backgroundColor: 'rgba(245,160,0,0.1)' }
    ]
  },
  options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
});

// L4 Impact Chart
new Chart(document.getElementById('l4ImpactChart'), {
  type: 'line',
  data: {
    labels: ['Q1 25', 'Q2 25', 'Q3 25', 'Q4 25', 'Q1 26', 'Q2 26'],
    datasets: [{
      label: 'Chỉ số Hiệu suất (Business Impact)',
      data: [65, 68, 72, 80, 85, 94],
      borderColor: '#27AE60', backgroundColor: 'rgba(39,174,96,0.1)', fill: true, tension: 0.4
    }]
  },
  options: chartDefaults
});

// ===== QUIZ LOGIC =====
function showQuizResult() {
  document.getElementById('quizResultModal').classList.add('active');
  try {
    const duration = 3 * 1000;
    const end = Date.now() + duration;
    (function frame() {
      confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: ['#1A4DA0', '#F5A000', '#27AE60'] });
      confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: ['#1A4DA0', '#F5A000', '#27AE60'] });
      if (Date.now() < end) requestAnimationFrame(frame);
    }());
  } catch(e) {}
}

// ===== ADMIN SYSTEM LOGIC =====

// Switch Admin Sub-tabs
document.querySelectorAll('.admin-tab').forEach(tab => {
  tab.addEventListener('click', function() {
    // UI Update
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    this.classList.add('active');
    
    // Section Update
    const targetSectionId = 'admin-' + this.dataset.adminTab;
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
    const targetSection = document.getElementById(targetSectionId);
    if (targetSection) targetSection.classList.add('active');
    
    // Resize charts if switching to overview
    if (this.dataset.adminTab === 'overview') {
      window.dispatchEvent(new Event('resize'));
    }
  });
});

// Initialize Admin Trend Chart
const adminTrendCtx = document.getElementById('adminTrendChart');
if (adminTrendCtx) {
  new Chart(adminTrendCtx, {
    type: 'line',
    data: {
      labels: ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN'],
      datasets: [
        {
          label: 'Học viên Online',
          data: [85, 120, 110, 145, 130, 90, 65],
          borderColor: '#1A4DA0',
          backgroundColor: 'rgba(26,77,160,0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          borderWidth: 3
        },
        {
          label: 'Lượt hoàn thành bài',
          data: [45, 62, 55, 88, 72, 40, 25],
          borderColor: '#27AE60',
          backgroundColor: 'transparent',
          borderDash: [5, 5],
          tension: 0.4,
          pointRadius: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20 } }
      },
      scales: {
        y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
        x: { grid: { display: false } }
      }
    }
  });
}

// Helper for tree nodes (visual toggle)
document.querySelectorAll('.tree-node').forEach(node => {
  node.addEventListener('click', function() {
    document.querySelectorAll('.tree-node').forEach(n => n.classList.remove('active'));
    this.classList.add('active');
  });
});

// Toggle switches interaction
document.querySelectorAll('.toggle-switch').forEach(toggle => {
  toggle.addEventListener('click', function() {
    this.classList.toggle('active');
  });
});

// Color picker interaction
document.querySelectorAll('.color-picker-item').forEach(item => {
  item.addEventListener('click', function() {
    document.querySelectorAll('.color-picker-item').forEach(i => {
       i.classList.remove('active');
       i.style.boxShadow = 'none';
       i.style.border = 'none';
    });
    this.classList.add('active');
    this.style.border = '2px solid #fff';
    this.style.boxShadow = '0 0 0 2px var(--blue)';
    
    // Toast notification simulation
    alert('Đã cập nhật màu sắc thương hiệu toàn hệ thống!');
  });
});

// Radio tags interaction
document.querySelectorAll('.radio-tag').forEach(tag => {
  tag.addEventListener('click', function() {
    const group = this.closest('.custom-radio-group');
    group.querySelectorAll('.radio-tag').forEach(t => {
       t.classList.remove('active');
       t.style.background = 'var(--bg3)';
       t.style.color = 'var(--text2)';
    });
    this.classList.add('active');
    this.style.background = 'var(--accent)';
    this.style.color = '#fff';
  });
});

// Lesson builder: Simple delete logic
document.querySelectorAll('.lesson-item-ui .btn-link[style*="red"]').forEach(btn => {
  btn.addEventListener('click', function(e) {
    e.stopPropagation();
    if(confirm('Bạn có chắc muốn xóa bài học này khỏi lộ trình?')) {
      const item = this.closest('.lesson-item-ui');
      item.style.opacity = '0';
      item.style.transform = 'translateX(20px)';
      setTimeout(() => item.remove(), 300);
    }
  });
});



// ===== CHATBOT LOGIC =====
const chatbotFab = document.getElementById('chatbotFab');
const chatbotWindow = document.getElementById('chatbotWindow');
const chatbotClose = document.getElementById('chatbotClose');
const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');
const chatbotBody = document.getElementById('chatbotBody');

chatbotFab.addEventListener('click', () => {
  chatbotWindow.classList.toggle('active');
  if (chatbotWindow.classList.contains('active')) {
    chatInput.focus();
    // Hide badge when opened
    document.querySelector('.fab-badge').style.display = 'none';
  }
});

chatbotClose.addEventListener('click', () => {
  chatbotWindow.classList.remove('active');
});

function addMessage(text, sender) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `chat-message ${sender}`;
  msgDiv.textContent = text;
  chatbotBody.appendChild(msgDiv);
  
  // Scroll to bottom
  chatbotBody.scrollTop = chatbotBody.scrollHeight;
}

function handleSendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  addMessage(text, 'user');
  chatInput.value = '';

  // Simulate Bot Response
  setTimeout(() => {
    let response = "";
    const q = text.toLowerCase();

    if (q.includes('lộ trình')) {
      response = "Bạn đang theo đuổi lộ trình 'Chỉ huy trưởng Công trình'. Bạn đã hoàn thành 4/5 khóa học. Chỉ còn khóa 'Nghiệm thu bàn giao' nữa thôi!";
    } else if (q.includes('chứng chỉ')) {
      response = "Bạn hiện có 6 chứng chỉ. Bạn có thể xem và tải chúng ở mục 'Thành tích' hoặc 'Báo cáo'.";
    } else if (q.includes('mật khẩu')) {
      response = "Để đổi mật khẩu, bạn vào 'Cài đặt' > 'Bảo mật'. Nếu quên mật khẩu, hãy liên hệ IT MHC nhé.";
    } else if (q.includes('bảng xếp hạng')) {
      response = "Bạn đang đứng thứ 8 trên bảng xếp hạng tháng này với 1.240 XP. Cố gắng thêm 100 XP nữa để lên hạng 7 nhé!";
    } else {
      response = "Cảm ơn bạn đã đặt câu hỏi. Tôi đang tìm kiếm thông tin chính xác nhất để hỗ trợ bạn. Bạn có muốn xem gợi ý các khóa học mới nhất không?";
    }

    addMessage(response, 'bot');
  }, 1000);
}

sendChatBtn.addEventListener('click', handleSendMessage);
chatInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') handleSendMessage();
});

function handleChatSuggestion(text) {
  chatInput.value = text;
  handleSendMessage();
  // Hide suggestions after first interaction if needed, or keep them
}

// ===== ONBOARDING VISIBILITY LOGIC =====
function checkOnboardingVisibility() {
  const roadmap = document.getElementById('onboardingRoadmap');
  if (!roadmap) return;

  // Logic: Nếu là NV cũ (giả định bằng flag) hoặc đã tắt bảng này thì không hiện
  const isOldEmployee = localStorage.getItem('mhc_is_old_employee') === 'true';
  const hasDismissed = localStorage.getItem('mhc_onboarding_dismissed') === 'true';

  if (isOldEmployee || hasDismissed) {
    roadmap.style.display = 'none';
  } else {
    roadmap.style.display = 'block';
    // Hiệu ứng hiện ra nhẹ nhàng
    roadmap.style.animation = 'fadeInUp 0.6s ease forwards';
  }
}

function dismissOnboarding() {
  const roadmap = document.getElementById('onboardingRoadmap');
  if (roadmap) {
    roadmap.style.transition = '0.4s all ease';
    roadmap.style.opacity = '0';
    roadmap.style.transform = 'translateY(-20px)';
    roadmap.style.maxHeight = '0';
    roadmap.style.padding = '0';
    roadmap.style.marginBottom = '0';
    roadmap.style.marginTop = '0';
    
    setTimeout(() => {
      roadmap.style.display = 'none';
      // Lưu lại trạng thái để lần sau không hiện nữa
      localStorage.setItem('mhc_onboarding_dismissed', 'true');
    }, 400);
  }
}

// Khởi tạo trạng thái hiển thị
checkOnboardingVisibility();

// Thêm animation fadeInUp vào style nếu chưa có
const style = document.createElement('style');
style.textContent = `
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
`;
document.head.appendChild(style);
