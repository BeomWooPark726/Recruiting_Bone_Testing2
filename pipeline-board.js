// Pipeline Board Module - Kanban-style candidate tracking

class PipelineBoard {
  constructor() {
    this.stages = [
      { id: 'applied', title: '서류 접수', color: 'var(--blue-500)' },
      { id: 'screening', title: '서류 검토', color: 'var(--indigo-500)' },
      { id: 'assignment', title: '과제', color: 'var(--purple-500)' },
      { id: 'interview1', title: '1차 인터뷰', color: 'var(--pink-500)' },
      { id: 'interview2', title: '2차 인터뷰', color: 'var(--rose-500)' },
      { id: 'offer', title: '처우 협의', color: 'var(--orange-500)' },
      { id: 'hired', title: '최종 합격', color: 'var(--green-500)' },
      { id: 'rejected', title: '탈락', color: 'var(--gray-500)' }
    ];

    this.draggedCard = null;
    this.container = document.getElementById('pipeline-board'); // Initialize container
    this.initialize();
  }

  initialize() {
    this.render();

    // Listen for data updates
    window.addEventListener('candidates-updated', () => {
      this.render();
    });
  }

  render() {
    this.renderSummary();
    this.container.innerHTML = '';

    this.stages.forEach(stage => {
      const stageElement = this.createStageElement(stage);
      this.container.appendChild(stageElement);
    });

    this.initializeDragAndDrop(); // Assuming this method will be defined elsewhere or is a placeholder
  }

  renderSummary() {
    const summaryContainer = document.getElementById('pipeline-summary');
    if (!summaryContainer) return;

    summaryContainer.innerHTML = '';
    summaryContainer.style.cssText = 'display: flex; gap: var(--space-xl); padding: var(--space-sm) var(--space-md); overflow-x: auto; align-items: center; border-bottom: 1px solid var(--gray-800); margin-bottom: var(--space-md);';

    const candidates = dataManager.getAllCandidates();
    const total = candidates.length;

    // Total
    const totalItem = document.createElement('div');
    totalItem.innerHTML = `<span style="color: var(--text-secondary); margin-right: 8px;">전체</span><strong style="color: var(--text-primary); font-size: 1.1rem;">${total}</strong>`;
    summaryContainer.appendChild(totalItem);

    // Separator
    const sep = document.createElement('div');
    sep.style.cssText = 'width: 1px; height: 20px; background: var(--gray-700);';
    summaryContainer.appendChild(sep);

    this.stages.forEach(stage => {
      const count = candidates.filter(c => c.stage === stage.id).length;
      const item = document.createElement('div');
      item.style.cssText = 'display: flex; align-items: center; gap: 8px; white-space: nowrap;';
      item.innerHTML = `
        <div style="width: 6px; height: 6px; border-radius: 50%; background-color: ${stage.color};"></div>
        <span style="color: var(--text-secondary); font-size: 0.9rem;">${stage.title}</span>
        <strong style="color: var(--text-primary);">${count}</strong>
      `;
      summaryContainer.appendChild(item);
    });
  }

  createStageElement(stage) {
    const stageDiv = document.createElement('div');
    stageDiv.className = 'pipeline-stage';
    stageDiv.dataset.stageId = stage.id;

    // Get candidates for this stage
    const candidates = dataManager.getCandidatesByStage(stage.id);

    // Stage header
    const header = document.createElement('div');
    header.className = 'stage-header';
    header.innerHTML = `
        <h3 class="stage-title" style="color: ${stage.color}">${stage.title}</h3>
        <span class="stage-count">${candidates.length}</span>
    `;

    // Stage cards container
    const cardsContainer = document.createElement('div');
    cardsContainer.className = 'stage-cards';

    // Add candidates
    if (candidates.length === 0) {
      const emptyState = document.createElement('div');
      emptyState.className = 'empty-state';
      emptyState.innerHTML = `
        <p class="text-sm">지원자가 없습니다</p>
      `;
      cardsContainer.appendChild(emptyState);
    } else {
      candidates.forEach(candidate => {
        const card = this.createCandidateCard(candidate);
        cardsContainer.appendChild(card);
      });
    }

    // Drag and drop events
    cardsContainer.addEventListener('dragover', (e) => {
      e.preventDefault();
      stageDiv.classList.add('drag-over');
    });

    cardsContainer.addEventListener('dragleave', () => {
      stageDiv.classList.remove('drag-over');
    });

    cardsContainer.addEventListener('drop', (e) => {
      e.preventDefault();
      stageDiv.classList.remove('drag-over');

      if (this.draggedCard) {
        const candidateId = this.draggedCard.dataset.candidateId;
        this.moveCandidateToStage(candidateId, stage.id);
      }
    });

    stageDiv.appendChild(header);
    stageDiv.appendChild(cardsContainer);

    return stageDiv;
  }

  createCandidateCard(candidate) {
    const card = document.createElement('div');
    card.className = 'candidate-card';
    card.draggable = true;
    card.dataset.candidateId = candidate.id;

    // Drag events
    card.addEventListener('dragstart', (e) => {
      this.draggedCard = card;
      card.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      this.draggedCard = null;
    });

    // Click to view details
    card.addEventListener('click', (e) => {
      if (!e.target.closest('.card-action-btn')) {
        window.candidateDetail.showCandidate(candidate.id);
      }
    });

    // Card content
    card.innerHTML = `
      <div class="card-header" style="margin-bottom: 0;">
        <div style="flex: 1; min-width: 0;">
          <div class="flex justify-between items-start">
             <h4 class="candidate-name" style="margin-bottom: 4px;">${candidate.name || '이름 없음'}</h4>
             ${getEvaluationBadge(candidate.evaluation)}
          </div>
          ${candidate.position ? `<p style="font-size: 0.8rem; color: var(--text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${candidate.position}</p>` : ''}
          <p class="candidate-email" style="margin-top: 4px;">${candidate.email || ''}</p>
        </div>
      </div>
      
      <div class="card-meta">
        ${candidate.position ? `
          <div class="meta-item">
            <svg class="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
            </svg>
            <span>${candidate.position}</span>
          </div>
        ` : ''}
        
        ${candidate.source ? `
          <div class="meta-item">
            <svg class="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
            </svg>
            <span>${candidate.source}</span>
          </div>
        ` : ''}
        
        <div class="meta-item">
          <svg class="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          <span>${formatRelativeTime(candidate.appliedDate)}</span>
        </div>
      </div>

      <div class="card-actions">
        <button class="card-action-btn" onclick="window.candidateDetail.showCandidate('${candidate.id}')">
          상세보기
        </button>
        ${candidate.stage !== 'rejected' ? `
          <button class="card-action-btn" onclick="window.pipelineBoard.rejectCandidate('${candidate.id}')">
            탈락
          </button>
        ` : ''}
      </div>
`;

    return card;
  }

  moveCandidateToStage(candidateId, newStageId) {
    const candidate = dataManager.getCandidateById(candidateId);
    if (!candidate) return;

    if (candidate.stage === newStageId) return;

    dataManager.moveCandidateToStage(candidateId, newStageId);

    const stageName = this.stages.find(s => s.id === newStageId)?.name || newStageId;
    showToast(`${candidate.name}님을 "${stageName}"(으)로 이동했습니다`, 'success');

    this.render();
  }

  rejectCandidate(candidateId) {
    if (confirm('정말 탈락 처리하시겠습니까?')) {
      this.moveCandidateToStage(candidateId, 'rejected');
    }
  }
}

// Initialize pipeline board
const pipelineBoard = new PipelineBoard();
window.pipelineBoard = pipelineBoard;
