// Candidate Detail Module - Shows detailed candidate information and interview tracking

class CandidateDetail {
  constructor() {
    this.currentCandidateId = null;
    this.initializeEventListeners();
  }

  initializeEventListeners() {
    const closeBtn = document.getElementById('close-candidate-modal');
    const modal = document.getElementById('candidate-modal');

    closeBtn.addEventListener('click', () => this.closeModal());

    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeModal();
    });

    // Add Candidate Button
    const addBtn = document.getElementById('add-candidate-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.openAddCandidateModal());
    }
  }

  openAddCandidateModal() {
    this.currentCandidateId = null;
    this.renderCandidateDetail(null); // Pass null to indicate new candidate
    const modal = document.getElementById('candidate-modal');
    modal.classList.add('active');
  }

  showCandidate(candidateId) {
    this.currentCandidateId = candidateId;
    const candidate = dataManager.getCandidateById(candidateId);

    if (!candidate) {
      showToast('지원자를 찾을 수 없습니다', 'error');
      return;
    }

    this.renderCandidateDetail(candidate);

    const modal = document.getElementById('candidate-modal');
    modal.classList.add('active');
  }

  closeModal() {
    const modal = document.getElementById('candidate-modal');
    modal.classList.remove('active');
    this.currentCandidateId = null;
  }

  renderCandidateDetail(candidate) {
    const nameElement = document.getElementById('candidate-name');
    const contentElement = document.getElementById('candidate-detail-content');

    const isNew = !candidate;
    const data = candidate || {
      name: '',
      email: '',
      phone: '',
      position: '',
      source: '',
      stage: 'applied',
      location: '',
      education: '',
      currentCompany: '',
      resumeLink: '',
      sourceDetail: '',
      manager: '',
      notes: '',
      evaluation: 'pending'
    };

    nameElement.textContent = isNew ? '새 지원자 추가' : (data.name || '지원자 상세');
    clearElement(contentElement);

    // Create tabs (Only Show info for new candidate)
    if (isNew) {
      const infoTab = this.createInfoTab(data, true);
      contentElement.appendChild(infoTab);
    } else {
      const tabsContainer = document.createElement('div');
      tabsContainer.className = 'tabs-container mb-xl';
      tabsContainer.innerHTML = `
        <div class="flex gap-md" style="border-bottom: 2px solid var(--gray-700);">
            <button class="tab-btn active" data-tab="info">기본 정보</button>
            <button class="tab-btn" data-tab="interviews">인터뷰</button>
            <button class="tab-btn" data-tab="activity">활동 내역</button>
        </div>
        `;

      // Tab content containers
      const infoTab = this.createInfoTab(data, false);
      const interviewsTab = this.createInterviewsTab(data);
      const activityTab = this.createActivityTab(data);

      contentElement.appendChild(tabsContainer);
      contentElement.appendChild(infoTab);
      contentElement.appendChild(interviewsTab);
      contentElement.appendChild(activityTab);

      // Tab switching
      const tabBtns = tabsContainer.querySelectorAll('.tab-btn');
      tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          tabBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');

          infoTab.classList.add('hidden');
          interviewsTab.classList.add('hidden');
          activityTab.classList.add('hidden');

          const tab = btn.dataset.tab;
          if (tab === 'info') infoTab.classList.remove('hidden');
          if (tab === 'interviews') interviewsTab.classList.remove('hidden');
          if (tab === 'activity') activityTab.classList.remove('hidden');
        });
      });
    }
  }

  createInfoTab(candidate, isNew) {
    const div = document.createElement('div');
    div.className = 'tab-content';
    div.id = 'info-tab';

    div.innerHTML = `
      <div class="card mb-lg">
        <div class="flex justify-between items-center mb-lg">
          <h4>지원자 정보</h4>
          ${getEvaluationBadge(candidate.evaluation)}
        </div>
        
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-lg);">
          <div class="input-group">
            <label class="input-label">이름</label>
            <input type="text" class="input" value="${candidate.name || ''}" id="edit-name">
          </div>
          
          <div class="input-group">
            <label class="input-label">이메일</label>
            <input type="email" class="input" value="${candidate.email || ''}" id="edit-email">
          </div>
          
          <div class="input-group">
            <label class="input-label">연락처</label>
            <input type="tel" class="input" value="${candidate.phone || ''}" id="edit-phone">
          </div>
          
          <div class="input-group">
            <label class="input-label">지원 포지션</label>
            <input type="text" class="input" value="${candidate.position || ''}" id="edit-position">
          </div>
          
          <div class="input-group">
            <label class="input-label">지원 경로</label>
            <input type="text" class="input" value="${candidate.source || ''}" id="edit-source">
          </div>
          
          <div class="input-group">
            <label class="input-label">현재 단계</label>
            <select class="input select" id="edit-stage">
              <option value="applied" ${candidate.stage === 'applied' ? 'selected' : ''}>서류 접수</option>
              <option value="screening" ${candidate.stage === 'screening' ? 'selected' : ''}>서류 검토</option>
              <option value="assignment" ${candidate.stage === 'assignment' ? 'selected' : ''}>과제</option>
              <option value="interview1" ${candidate.stage === 'interview1' ? 'selected' : ''}>1차 인터뷰</option>
              <option value="interview2" ${candidate.stage === 'interview2' ? 'selected' : ''}>2차 인터뷰</option>
              <option value="offer" ${candidate.stage === 'offer' ? 'selected' : ''}>처우 협의</option>
              <option value="hired" ${candidate.stage === 'hired' ? 'selected' : ''}>최종 합격</option>
              <option value="rejected" ${candidate.stage === 'rejected' ? 'selected' : ''}>탈락</option>
            </select>
          </div>

          <div class="input-group">
            <label class="input-label">거주지</label>
            <input type="text" class="input" value="${candidate.location || ''}" id="edit-location">
          </div>

          <div class="input-group">
            <label class="input-label">학력</label>
            <input type="text" class="input" value="${candidate.education || ''}" id="edit-education">
          </div>

          <div class="input-group">
            <label class="input-label">현재 직장</label>
            <input type="text" class="input" value="${candidate.currentCompany || ''}" id="edit-currentCompany">
          </div>

          <div class="input-group">
            <label class="input-label">이력서 링크</label>
            <input type="text" class="input" value="${candidate.resumeLink || ''}" id="edit-resumeLink">
          </div>
          
           <div class="input-group">
            <label class="input-label">지원 상세</label>
            <input type="text" class="input" value="${candidate.sourceDetail || ''}" id="edit-sourceDetail">
          </div>

           <div class="input-group">
            <label class="input-label">담당자</label>
            <input type="text" class="input" value="${candidate.manager || ''}" id="edit-manager">
          </div>
        </div>
        
        <div class="input-group mt-lg">
          <label class="input-label">메모</label>
          <textarea class="input" rows="6" id="edit-notes">${candidate.notes || ''}</textarea>
        </div>
        
        <div class="flex gap-md mt-lg">
          <button class="btn btn-primary" id="save-candidate-btn">${isNew ? '추가' : '저장'}</button>
          ${!isNew ? `<button class="btn btn-secondary" id="add-note-btn">메모 추가</button>
          <button class="btn btn-ghost" style="margin-left: auto; color: var(--danger);" id="delete-candidate-btn">삭제</button>` : ''}
        </div>
      </div>
    `;

    // Event listeners
    setTimeout(() => {
      document.getElementById('save-candidate-btn')?.addEventListener('click', () => {
        if (isNew) {
          this.addNewCandidate();
        } else {
          this.saveCandidate(candidate.id);
        }
      });

      if (!isNew) {
        document.getElementById('add-note-btn')?.addEventListener('click', () => {
          this.addNote(candidate.id);
        });

        document.getElementById('delete-candidate-btn')?.addEventListener('click', () => {
          this.deleteCandidate(candidate.id);
        });
      }
    }, 0);

    return div;
  }

  createInterviewsTab(candidate) {
    const div = document.createElement('div');
    div.className = 'tab-content hidden';
    div.id = 'interviews-tab';

    const interviews = candidate.interviews || [];

    div.innerHTML = `
      <div class="flex justify-between items-center mb-lg">
        <h4>인터뷰 기록</h4>
        <button class="btn btn-primary" id="add-interview-btn">인터뷰 추가</button>
      </div>

      <div id="interviews-list">
        ${interviews.length === 0 ? `
          <div class="empty-state">
            <p>아직 인터뷰 기록이 없습니다</p>
          </div>
        ` : interviews.map(interview => `
          <div class="card mb-md">
            <div class="flex justify-between items-center mb-md">
              <div>
                <strong>${formatDate(interview.date)}</strong>
                ${interview.interviewer ? `<span class="text-secondary"> · ${interview.interviewer}</span>` : ''}
              </div>
              ${getEvaluationBadge(interview.evaluation)}
            </div>
            
            ${interview.questions ? `
              <div class="mb-md">
                <label class="input-label">질문</label>
                <p class="text-sm">${interview.questions}</p>
              </div>
            ` : ''}
            
            ${interview.answers ? `
              <div class="mb-md">
                <label class="input-label">답변</label>
                <p class="text-sm">${interview.answers}</p>
              </div>
            ` : ''}
            
            ${interview.feedback ? `
              <div>
                <label class="input-label">피드백</label>
                <p class="text-sm">${interview.feedback}</p>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>

      <div id="interview-form" class="card hidden mt-lg">
        <h4 class="mb-md">새 인터뷰 기록</h4>
        
        <div class="input-group">
          <label class="input-label">면접관</label>
          <input type="text" class="input" id="interview-interviewer" placeholder="면접관 이름">
        </div>
        
        <div class="input-group">
          <label class="input-label">평가 결과</label>
          <select class="input select" id="interview-evaluation">
            <option value="pending">평가 대기</option>
            <option value="pass">Pass</option>
            <option value="fail">Fail</option>
            <option value="not_sure">Not Sure</option>
          </select>
        </div>
        
        <div class="input-group">
          <label class="input-label">질문</label>
          <textarea class="input" rows="3" id="interview-questions" placeholder="면접 질문 내용"></textarea>
        </div>
        
        <div class="input-group">
          <label class="input-label">답변</label>
          <textarea class="input" rows="3" id="interview-answers" placeholder="지원자 답변 내용"></textarea>
        </div>
        
        <div class="input-group">
          <label class="input-label">피드백</label>
          <textarea class="input" rows="4" id="interview-feedback" placeholder="면접관 총평 및 피드백"></textarea>
        </div>
        
        <div class="flex gap-md">
          <button class="btn btn-primary" id="save-interview-btn">저장</button>
          <button class="btn btn-secondary" id="cancel-interview-btn">취소</button>
        </div>
      </div>
    `;

    // Event listeners
    setTimeout(() => {
      document.getElementById('add-interview-btn')?.addEventListener('click', () => {
        document.getElementById('interview-form').classList.remove('hidden');
      });

      document.getElementById('cancel-interview-btn')?.addEventListener('click', () => {
        document.getElementById('interview-form').classList.add('hidden');
      });

      document.getElementById('save-interview-btn')?.addEventListener('click', () => {
        this.saveInterview(candidate.id);
      });
    }, 0);

    return div;
  }

  createActivityTab(candidate) {
    const div = document.createElement('div');
    div.className = 'tab-content hidden';
    div.id = 'activity-tab';

    const activities = dataManager.getCandidateActivities(candidate.id);

    div.innerHTML = `
      <h4 class="mb-lg">활동 내역</h4>
      
      ${activities.length === 0 ? `
        <div class="empty-state">
          <p>활동 내역이 없습니다</p>
        </div>
      ` : `
        <div class="activity-timeline">
          ${activities.map(activity => `
            <div class="activity-item">
              <div class="activity-header">
                <span class="activity-title">${activity.description}</span>
                <span class="activity-time">${formatRelativeTime(activity.timestamp)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;

    return div;
  }

  saveCandidate(candidateId) {
    const updates = {
      name: document.getElementById('edit-name').value,
      email: document.getElementById('edit-email').value,
      phone: document.getElementById('edit-phone').value,
      position: document.getElementById('edit-position').value,
      source: document.getElementById('edit-source').value,
      stage: document.getElementById('edit-stage').value,
      location: document.getElementById('edit-location').value,
      education: document.getElementById('edit-education').value,
      currentCompany: document.getElementById('edit-currentCompany').value,
      resumeLink: document.getElementById('edit-resumeLink').value,
      sourceDetail: document.getElementById('edit-sourceDetail').value,
      manager: document.getElementById('edit-manager').value,
      notes: document.getElementById('edit-notes').value
    };

    dataManager.updateCandidate(candidateId, updates);
    showToast('저장되었습니다', 'success');

    window.dispatchEvent(new CustomEvent('candidates-updated'));
    this.closeModal();
  }

  addNewCandidate() {
    const newCandidate = {
      name: document.getElementById('edit-name').value,
      email: document.getElementById('edit-email').value,
      phone: document.getElementById('edit-phone').value,
      position: document.getElementById('edit-position').value,
      source: document.getElementById('edit-source').value,
      stage: document.getElementById('edit-stage').value,
      location: document.getElementById('edit-location').value,
      education: document.getElementById('edit-education').value,
      currentCompany: document.getElementById('edit-currentCompany').value,
      resumeLink: document.getElementById('edit-resumeLink').value,
      sourceDetail: document.getElementById('edit-sourceDetail').value,
      manager: document.getElementById('edit-manager').value,
      notes: document.getElementById('edit-notes').value
    };

    if (!newCandidate.name) {
      showToast('이름을 입력해주세요', 'error');
      return;
    }

    dataManager.addCandidate(newCandidate);
    showToast('지원자가 추가되었습니다', 'success');

    window.dispatchEvent(new CustomEvent('candidates-updated'));
    this.closeModal();
  }

  addNote(candidateId) {
    const note = prompt('메모를 입력하세요:');
    if (note && note.trim()) {
      dataManager.addNote(candidateId, note.trim());
      showToast('메모가 추가되었습니다', 'success');
      this.showCandidate(candidateId); // Refresh
    }
  }

  saveInterview(candidateId) {
    const interviewData = {
      interviewer: document.getElementById('interview-interviewer').value,
      evaluation: document.getElementById('interview-evaluation').value,
      questions: document.getElementById('interview-questions').value,
      answers: document.getElementById('interview-answers').value,
      feedback: document.getElementById('interview-feedback').value
    };

    dataManager.addInterview(candidateId, interviewData);
    showToast('인터뷰가 기록되었습니다', 'success');

    window.dispatchEvent(new CustomEvent('candidates-updated'));
    this.showCandidate(candidateId); // Refresh
  }

  deleteCandidate(candidateId) {
    if (confirm('정말 이 지원자를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      dataManager.deleteCandidate(candidateId);
      showToast('삭제되었습니다', 'success');

      window.dispatchEvent(new CustomEvent('candidates-updated'));
      this.closeModal();
    }
  }
}

// Initialize candidate detail
const candidateDetail = new CandidateDetail();
window.candidateDetail = candidateDetail;
