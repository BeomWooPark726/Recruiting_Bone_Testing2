// CSV Import Module

class CSVImporter {
    constructor() {
        this.csvData = null;
        this.columnMapping = {};
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Modal controls
        const importBtn = document.getElementById('import-csv-btn');
        const closeBtn = document.getElementById('close-csv-modal');
        const modal = document.getElementById('csv-modal');

        importBtn.addEventListener('click', () => this.openModal());
        closeBtn.addEventListener('click', () => this.closeModal());

        // Click outside to close
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal();
        });

        // File upload
        const uploadArea = document.getElementById('upload-area');
        const fileInput = document.getElementById('csv-file-input');
        const selectFileBtn = document.getElementById('select-file-btn');

        selectFileBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('drag-over');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            const file = e.dataTransfer.files[0];
            if (file && file.name.endsWith('.csv')) {
                this.processFile(file);
            } else {
                showToast('CSV 파일만 업로드 가능합니다', 'error');
            }
        });

        // Navigation buttons
        document.getElementById('back-to-upload-btn').addEventListener('click', () => {
            this.showStep('csv-upload-step');
        });

        document.getElementById('preview-data-btn').addEventListener('click', () => {
            this.previewData();
        });

        document.getElementById('back-to-mapping-btn').addEventListener('click', () => {
            this.showStep('csv-mapping-step');
        });

        document.getElementById('import-data-btn').addEventListener('click', () => {
            this.importData();
        });
    }

    openModal() {
        const modal = document.getElementById('csv-modal');
        modal.classList.add('active');
        this.showStep('csv-upload-step');
        this.resetImporter();
    }

    closeModal() {
        const modal = document.getElementById('csv-modal');
        modal.classList.remove('active');
    }

    showStep(stepId) {
        const steps = document.querySelectorAll('.csv-step');
        steps.forEach(step => step.classList.add('hidden'));
        document.getElementById(stepId).classList.remove('hidden');
    }

    resetImporter() {
        this.csvData = null;
        this.columnMapping = {};
        document.getElementById('csv-file-input').value = '';
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    processFile(file) {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const text = e.target.result;
                this.csvData = parseCSV(text);

                if (this.csvData.rows.length === 0) {
                    showToast('CSV 파일에 데이터가 없습니다', 'error');
                    return;
                }

                showToast(`${this.csvData.rows.length}개의 행을 읽었습니다`, 'success');
                this.showMappingStep();
            } catch (error) {
                showToast('CSV 파일 처리 중 오류가 발생했습니다', 'error');
                console.error(error);
            }
        };

        reader.onerror = () => {
            showToast('파일을 읽을 수 없습니다', 'error');
        };

        reader.readAsText(file);
    }

    showMappingStep() {
        const mappingContainer = document.getElementById('column-mapping');
        clearElement(mappingContainer);

        const systemFields = [
            { id: 'name', label: '이름', required: true },
            { id: 'email', label: '이메일', required: true },
            { id: 'phone', label: '연락처', required: false },
            { id: 'position', label: '지원 포지션', required: false },
            { id: 'source', label: '지원 경로', required: false },
            { id: 'sourceDetail', label: '지원 경로상세', required: false },
            { id: 'appliedDate', label: '지원 날짜', required: false },
            { id: 'location', label: '거주지', required: false },
            { id: 'education', label: '학력', required: false },
            { id: 'currentCompany', label: '현재 직장', required: false },
            { id: 'resumeLink', label: '이력서 링크', required: false },
            { id: 'manager', label: '담당자', required: false },
            { id: 'notes', label: '메모', required: false }
        ];

        systemFields.forEach(field => {
            const row = document.createElement('div');
            row.className = 'mapping-row';

            // CSV column selector
            const csvSelect = document.createElement('select');
            csvSelect.className = 'input select';
            csvSelect.innerHTML = `
        <option value="">선택 안 함</option>
        ${this.csvData.headers.map(h => `<option value="${h}">${h}</option>`).join('')}
      `;

            // Try to auto-match
            const autoMatch = this.autoMatchColumn(field.id);
            if (autoMatch) {
                csvSelect.value = autoMatch;
                this.columnMapping[field.id] = autoMatch;
            }

            csvSelect.addEventListener('change', (e) => {
                if (e.target.value) {
                    this.columnMapping[field.id] = e.target.value;
                } else {
                    delete this.columnMapping[field.id];
                }
            });

            // Arrow
            const arrow = document.createElement('div');
            arrow.className = 'mapping-arrow';
            arrow.textContent = '→';

            // System field label
            const systemLabel = document.createElement('div');
            systemLabel.className = 'input-label';
            systemLabel.textContent = field.label + (field.required ? ' *' : '');

            row.appendChild(csvSelect);
            row.appendChild(arrow);
            row.appendChild(systemLabel);

            mappingContainer.appendChild(row);
        });

        this.showStep('csv-mapping-step');
    }

    autoMatchColumn(fieldId) {
        const patterns = {
            name: ['이름', '성명', 'name', '지원자'],
            email: ['이메일', 'email', '메일', 'e-mail'],
            phone: ['연락처', '전화', '전화번호', 'phone', 'tel', '휴대폰'],
            position: ['포지션', '직무', 'position', '지원직무'],
            source: ['경로', '지원경로', 'source', '채널'],
            sourceDetail: ['상세', 'detail'],
            appliedDate: ['지원일', '날짜', 'date', '지원날짜'],
            location: ['거주지', '위치', 'location', '지역'],
            education: ['학력', '학교', 'education', '전공'],
            currentCompany: ['직장', '회사', 'company', '소속', 'current'],
            resumeLink: ['이력서', '링크', 'resume', 'link', 'cv'],
            manager: ['담당자', 'manager', 'pic'],
            notes: ['메모', '비고', 'notes', 'note', 'remarks']
        };

        const pattern = patterns[fieldId];
        if (!pattern) return null;

        return this.csvData.headers.find(header => {
            const lowerHeader = header.toLowerCase();
            return pattern.some(p => lowerHeader.includes(p.toLowerCase()));
        });
    }

    previewData() {
        // Validate required mappings
        if (!this.columnMapping.name && !this.columnMapping.email) {
            showToast('이름 또는 이메일 중 하나는 필수입니다', 'error');
            return;
        }

        const previewContainer = document.getElementById('preview-container');
        clearElement(previewContainer);

        const table = document.createElement('table');
        table.className = 'preview-table';

        // Create header
        const thead = document.createElement('thead');
        const headerRow = document.createElement('tr');

        Object.keys(this.columnMapping).forEach(fieldId => {
            const th = document.createElement('th');
            th.textContent = this.getFieldLabel(fieldId);
            headerRow.appendChild(th);
        });
        thead.appendChild(headerRow);
        table.appendChild(thead);

        // Create body with preview rows (max 10)
        const tbody = document.createElement('tbody');
        const previewRows = this.csvData.rows.slice(0, 10);

        previewRows.forEach(row => {
            const tr = document.createElement('tr');

            Object.entries(this.columnMapping).forEach(([fieldId, csvColumn]) => {
                const td = document.createElement('td');
                td.textContent = row[csvColumn] || '-';
                tr.appendChild(td);
            });

            tbody.appendChild(tr);
        });
        table.appendChild(tbody);

        previewContainer.appendChild(table);

        if (this.csvData.rows.length > 10) {
            const note = document.createElement('p');
            note.className = 'text-sm text-secondary mt-md';
            note.textContent = `처음 10개 행만 표시됩니다. 총 ${this.csvData.rows.length}개 행이 가져오기됩니다.`;
            previewContainer.appendChild(note);
        }

        this.showStep('csv-preview-step');
    }

    getFieldLabel(fieldId) {
        const labels = {
            name: '이름',
            email: '이메일',
            phone: '연락처',
            position: '포지션',
            source: '지원 경로',
            sourceDetail: '지원 경로상세',
            appliedDate: '지원 날짜',
            location: '거주지',
            education: '학력',
            currentCompany: '현재 직장',
            resumeLink: '이력서 링크',
            manager: '담당자',
            notes: '메모'
        };
        return labels[fieldId] || fieldId;
    }

    importData() {
        const skipDuplicates = document.getElementById('skip-duplicates').checked;

        // Transform CSV data to candidate format
        const candidatesData = this.csvData.rows.map(row => {
            const candidate = {};

            Object.entries(this.columnMapping).forEach(([fieldId, csvColumn]) => {
                let value = row[csvColumn] || '';
                if (fieldId === 'stage') {
                    value = this.normalizeStage(value);
                }
                candidate[fieldId] = value;
            });

            return candidate;
        });

        // Import using data manager
        const results = dataManager.bulkImport(candidatesData, skipDuplicates);

        // Show results
        let message = `${results.imported}개 추가`;
        if (results.updated > 0) message += `, ${results.updated}개 업데이트`;
        if (results.skipped > 0) message += `, ${results.skipped}개 건너뜀`;

        if (results.errors.length > 0) {
            console.error('Import errors:', results.errors);
            showToast(`일부 오류 발생: ${message}`, 'warning');
        } else {
            showToast(`성공적으로 가져왔습니다: ${message}`, 'success');
        }

        // Close modal and refresh view
        this.closeModal();

        // Trigger refresh event
        window.dispatchEvent(new CustomEvent('candidates-updated'));
    }
    // Normalize stage name
    normalizeStage(stageName) {
        if (!stageName) return 'applied';

        const map = {
            '서류 접수': 'applied', '서류접수': 'applied', '접수': 'applied',
            '서류 검토': 'screening', '서류검토': 'screening', '검토': 'screening',
            '과제': 'assignment', '과제 전형': 'assignment',
            '1차 인터뷰': 'interview1', '1차 면접': 'interview1', '직무 면접': 'interview1',
            '2차 인터뷰': 'interview2', '2차 면접': 'interview2', '컬처 핏': 'interview2', '임원 면접': 'interview2',
            '처우 협의': 'offer', '처우협의': 'offer', '협의': 'offer',
            '최종 합격': 'hired', '최종합격': 'hired', '합격': 'hired', '입사': 'hired',
            '탈락': 'rejected', '불합격': 'rejected'
        };

        return map[stageName] || map[stageName.trim()] || 'applied';
    }
}

// Initialize CSV importer
const csvImporter = new CSVImporter();
