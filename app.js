// Main Application Controller

class RecruitFlowApp {
  constructor() {
    this.currentView = 'pipeline';
    this.initialize();
  }

  initialize() {
    this.setupNavigation();
    this.setupExport();
    this.loadInitialData();
    this.renderCurrentView();

    // Listen for data updates
    window.addEventListener('candidates-updated', () => {
      this.renderCurrentView();
    });
  }

  setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();

        // Update active state
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Switch view
        const view = link.dataset.view;
        this.switchView(view);
      });
    });
  }

  setupExport() {
    const exportBtn = document.getElementById('export-btn');
    exportBtn.addEventListener('click', () => {
      this.exportData();
    });
  }

  switchView(viewName) {
    this.currentView = viewName;

    // Hide all views
    const views = document.querySelectorAll('.view-container');
    views.forEach(view => view.classList.add('hidden'));

    // Show current view
    const currentViewElement = document.getElementById(`${viewName}-view`);
    if (currentViewElement) {
      currentViewElement.classList.remove('hidden');
    }

    this.renderCurrentView();
  }

  renderCurrentView() {
    switch (this.currentView) {
      case 'pipeline':
        // Pipeline board renders itself
        break;
      case 'candidates':
        this.renderCandidatesList();
        break;
      case 'analytics':
        this.renderAnalytics();
        break;
    }
  }

  renderCandidatesList() {
    const container = document.getElementById('candidates-list');
    clearElement(container);

    const candidates = dataManager.getAllCandidates();

    if (candidates.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
          </svg>
          <h3>지원자가 없습니다</h3>
          <p>CSV 파일을 업로드하여 지원자를 추가하세요</p>
        </div>
      `;
      return;
    }

    // Create table
    const tableWrapper = document.createElement('div');
    tableWrapper.className = 'candidates-table';

    const table = document.createElement('table');
    table.innerHTML = `
      <thead>
        <tr>
          <th>이름</th>
          <th>이메일</th>
          <th>연락처</th>
          <th>포지션</th>
          <th>단계</th>
          <th>평가</th>
          <th>지원일</th>
        </tr>
      </thead>
      <tbody>
        ${candidates.map(c => `
          <tr onclick="window.candidateDetail.showCandidate('${c.id}')" style="cursor: pointer;">
            <td><strong>${c.name || '-'}</strong></td>
            <td>${c.email || '-'}</td>
            <td>${c.phone || '-'}</td>
            <td>${c.position || '-'}</td>
            <td><span class="badge badge-neutral">${getStageDisplayName(c.stage)}</span></td>
            <td>${getEvaluationBadge(c.evaluation)}</td>
            <td class="text-sm text-secondary">${formatDate(c.appliedDate)}</td>
          </tr>
        `).join('')}
      </tbody>
    `;

    tableWrapper.appendChild(table);
    container.appendChild(tableWrapper);

    // Setup search and filter
    this.setupCandidatesFilter();
  }

  setupCandidatesFilter() {
    const searchInput = document.getElementById('search-input');
    const filterStage = document.getElementById('filter-stage');

    const applyFilters = debounce(() => {
      const searchQuery = searchInput.value.toLowerCase();
      const stageFilter = filterStage.value;

      let filtered = dataManager.getAllCandidates();

      // Apply search
      if (searchQuery) {
        filtered = filtered.filter(c =>
          c.name.toLowerCase().includes(searchQuery) ||
          (c.email && c.email.toLowerCase().includes(searchQuery)) ||
          (c.phone && c.phone.includes(searchQuery))
        );
      }

      // Apply stage filter
      if (stageFilter) {
        filtered = filtered.filter(c => c.stage === stageFilter);
      }

      this.renderFilteredCandidates(filtered);
    }, 300);

    searchInput.addEventListener('input', applyFilters);
    filterStage.addEventListener('change', applyFilters);
  }

  renderFilteredCandidates(candidates) {
    const tbody = document.querySelector('.candidates-table tbody');
    if (!tbody) return;

    clearElement(tbody);

    if (candidates.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: var(--space-2xl);">
            <p class="text-secondary">검색 결과가 없습니다</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = candidates.map(c => `
      <tr onclick="window.candidateDetail.showCandidate('${c.id}')" style="cursor: pointer;">
        <td><strong>${c.name || '-'}</strong></td>
        <td>${c.email || '-'}</td>
        <td>${c.phone || '-'}</td>
        <td>${c.position || '-'}</td>
        <td><span class="badge badge-neutral">${getStageDisplayName(c.stage)}</span></td>
        <td>${getEvaluationBadge(c.evaluation)}</td>
        <td class="text-sm text-secondary">${formatDate(c.appliedDate)}</td>
      </tr>
    `).join('');
  }

  renderAnalytics() {
    const container = document.getElementById('analytics-dashboard');
    clearElement(container);

    const stats = dataManager.getStatistics();

    // Stats grid
    const statsGrid = document.createElement('div');
    statsGrid.className = 'analytics-grid';

    statsGrid.innerHTML = `
      <div class="stat-card">
        <div class="stat-label">전체 지원자</div>
        <div class="stat-value">${stats.total}</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">최종 합격</div>
        <div class="stat-value">${stats.byStage.hired || 0}</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">진행 중</div>
        <div class="stat-value">${stats.total - (stats.byStage.hired || 0) - (stats.byStage.rejected || 0)}</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">탈락</div>
        <div class="stat-value">${stats.byStage.rejected || 0}</div>
      </div>
    `;

    container.appendChild(statsGrid);

    // Stage breakdown
    const stageBreakdown = document.createElement('div');
    stageBreakdown.className = 'card mb-xl';
    stageBreakdown.innerHTML = `
      <h4 class="mb-lg">단계별 현황</h4>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-md);">
        ${Object.entries(stats.byStage).map(([stage, count]) => `
          <div style="padding: var(--space-md); background: var(--bg-secondary); border-radius: var(--radius-md);">
            <div class="text-sm text-secondary mb-xs">${getStageDisplayName(stage)}</div>
            <div style="font-size: 1.5rem; font-weight: 700;">${count}</div>
            <div class="text-xs text-tertiary mt-xs">평균 ${stats.avgTimeByStage[stage] || 0}일</div>
          </div>
        `).join('')}
      </div>
    `;

    container.appendChild(stageBreakdown);

    // Recent activity
    const recentActivity = document.createElement('div');
    recentActivity.className = 'card';
    recentActivity.innerHTML = `
      <h4 class="mb-lg">최근 활동</h4>
      <div id="recent-activity-log"></div>
    `;

    container.appendChild(recentActivity);
    activityLog.renderActivityLog('recent-activity-log');
  }

  exportData() {
    const candidates = dataManager.getAllCandidates();

    if (candidates.length === 0) {
      showToast('내보낼 데이터가 없습니다', 'error');
      return;
    }

    const exportData = candidates.map(c => ({
      '이름': c.name,
      '이메일': c.email,
      '연락처': c.phone,
      '포지션': c.position,
      '지원경로': c.source,
      '지원경로상세': c.sourceDetail,
      '현재단계': getStageDisplayName(c.stage),
      '평가': c.evaluation,
      '거주지': c.location,
      '학력': c.education,
      '현재직장': c.currentCompany,
      '이력서': c.resumeLink,
      '담당자': c.manager,
      '지원일': formatDate(c.appliedDate),
      '메모': c.notes
    }));

    const filename = `recruitflow_export_${new Date().toISOString().split('T')[0]}.csv`;
    exportToCSV(exportData, filename);
  }

  loadInitialData() {
    // Check if this is first time use
    const candidates = dataManager.getAllCandidates();

    // Check if we need to seed data (empty or incomplete import)
    if (typeof seedData !== 'undefined' && seedData.length > 0) {
      if (candidates.length === 0 || candidates.length < seedData.length) {
        // Clear existing if incomplete to avoid duplicates mixed with old data
        // identifying duplicates is hard without IDs, so we'll just clear and re-import for now
        // since this is an "initial load" scenario fix
        if (candidates.length > 0) {
          console.log('Detected incomplete data. Re-importing full dataset...');
          dataManager.clearAllData();
        }

        dataManager.bulkImport(seedData);
        window.dispatchEvent(new CustomEvent('candidates-updated')); // Notify other components
        this.renderCurrentView();
        setTimeout(() => {
          showToast(`총 ${seedData.length}명의 데이터가 로드되었습니다.`, 'success');
        }, 500);
        return;
      }
    }

    if (candidates.length === 0) {
      // Show welcome message if still empty
      setTimeout(() => {
        showToast('RecruitFlow에 오신 것을 환영합니다! CSV 파일을 업로드하여 시작하세요.', 'info');
      }, 500);
    }
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new RecruitFlowApp();
  window.recruitFlowApp = app;
});

// Add tab button styles
const style = document.createElement('style');
style.textContent = `
  .tab-btn {
    padding: var(--space-sm) var(--space-lg);
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    color: var(--text-secondary);
    font-weight: 600;
    cursor: pointer;
    transition: all var(--transition-fast);
  }

  .tab-btn:hover {
    color: var(--text-primary);
  }

  .tab-btn.active {
    color: var(--primary-500);
    border-bottom-color: var(--primary-500);
  }

  .tabs-container {
    margin-bottom: var(--space-xl);
  }
`;
document.head.appendChild(style);
