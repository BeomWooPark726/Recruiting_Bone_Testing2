// Data Manager - Handles all candidate data operations and persistence

class DataManager {
    constructor() {
        this.STORAGE_KEY = 'recruitflow_candidates';
        this.ACTIVITY_KEY = 'recruitflow_activities';
        this.candidates = this.loadCandidates();
        this.activities = this.loadActivities();
    }

    // Load candidates from localStorage
    loadCandidates() {
        return loadFromStorage(this.STORAGE_KEY, []);
    }

    // Load activities from localStorage
    loadActivities() {
        return loadFromStorage(this.ACTIVITY_KEY, []);
    }

    // Save candidates to localStorage
    saveCandidates() {
        return saveToStorage(this.STORAGE_KEY, this.candidates);
    }

    // Save activities to localStorage
    saveActivities() {
        return saveToStorage(this.ACTIVITY_KEY, this.activities);
    }

    // Get all candidates
    getAllCandidates() {
        return [...this.candidates];
    }

    // Get candidate by ID
    getCandidateById(id) {
        return this.candidates.find(c => c.id === id);
    }

    // Get candidates by stage
    getCandidatesByStage(stage) {
        return this.candidates.filter(c => c.stage === stage);
    }

    // Add new candidate
    addCandidate(candidateData) {
        const candidate = {
            id: generateId(),
            name: candidateData.name || '',
            email: candidateData.email || '',
            phone: candidateData.phone || '',
            source: candidateData.source || '',
            position: candidateData.position || '',
            stage: candidateData.stage || 'applied',
            evaluation: candidateData.evaluation || 'pending',
            location: candidateData.location || '',
            education: candidateData.education || '',
            currentCompany: candidateData.currentCompany || '',
            resumeLink: candidateData.resumeLink || '',
            sourceDetail: candidateData.sourceDetail || '',
            manager: candidateData.manager || '',
            appliedDate: candidateData.appliedDate || new Date().toISOString(),
            notes: candidateData.notes || '',
            interviews: candidateData.interviews || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.candidates.push(candidate);
        this.saveCandidates();

        // Log activity
        this.addActivity({
            candidateId: candidate.id,
            candidateName: candidate.name,
            type: 'created',
            description: `${candidate.name}님이 지원했습니다`,
            metadata: { stage: candidate.stage }
        });

        return candidate;
    }

    // Update candidate
    updateCandidate(id, updates) {
        const index = this.candidates.findIndex(c => c.id === id);
        if (index === -1) return null;

        const oldCandidate = { ...this.candidates[index] };
        this.candidates[index] = {
            ...this.candidates[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        this.saveCandidates();

        // Log stage change activity
        if (updates.stage && oldCandidate.stage !== updates.stage) {
            this.addActivity({
                candidateId: id,
                candidateName: this.candidates[index].name,
                type: 'stage_change',
                description: `단계가 변경되었습니다: ${getStageDisplayName(oldCandidate.stage)} → ${getStageDisplayName(updates.stage)}`,
                metadata: {
                    oldStage: oldCandidate.stage,
                    newStage: updates.stage
                }
            });
        }

        // Log evaluation change activity
        if (updates.evaluation && oldCandidate.evaluation !== updates.evaluation) {
            this.addActivity({
                candidateId: id,
                candidateName: this.candidates[index].name,
                type: 'evaluation',
                description: `평가가 기록되었습니다: ${updates.evaluation.toUpperCase()}`,
                metadata: {
                    evaluation: updates.evaluation
                }
            });
        }

        return this.candidates[index];
    }

    // Delete candidate
    deleteCandidate(id) {
        const index = this.candidates.findIndex(c => c.id === id);
        if (index === -1) return false;

        const candidate = this.candidates[index];
        this.candidates.splice(index, 1);
        this.saveCandidates();

        this.addActivity({
            candidateId: id,
            candidateName: candidate.name,
            type: 'deleted',
            description: `${candidate.name}님의 정보가 삭제되었습니다`
        });

        return true;
    }

    // Move candidate to stage
    moveCandidateToStage(id, newStage) {
        return this.updateCandidate(id, { stage: newStage });
    }

    // Add interview record
    addInterview(candidateId, interviewData) {
        const candidate = this.getCandidateById(candidateId);
        if (!candidate) return null;

        const interview = {
            id: generateId(),
            date: interviewData.date || new Date().toISOString(),
            interviewer: interviewData.interviewer || '',
            evaluation: interviewData.evaluation || 'pending',
            questions: interviewData.questions || '',
            answers: interviewData.answers || '',
            feedback: interviewData.feedback || '',
            createdAt: new Date().toISOString()
        };

        candidate.interviews = candidate.interviews || [];
        candidate.interviews.push(interview);

        this.updateCandidate(candidateId, {
            interviews: candidate.interviews,
            evaluation: interview.evaluation
        });

        this.addActivity({
            candidateId: candidateId,
            candidateName: candidate.name,
            type: 'interview',
            description: `인터뷰가 진행되었습니다 - ${interview.evaluation.toUpperCase()}`,
            metadata: {
                interviewId: interview.id,
                evaluation: interview.evaluation
            }
        });

        return interview;
    }

    // Add note to candidate
    addNote(candidateId, note) {
        const candidate = this.getCandidateById(candidateId);
        if (!candidate) return null;

        const currentNotes = candidate.notes || '';
        const timestamp = formatDateTime(new Date());
        const newNote = `[${timestamp}]\n${note}\n\n`;

        this.updateCandidate(candidateId, {
            notes: newNote + currentNotes
        });

        this.addActivity({
            candidateId: candidateId,
            candidateName: candidate.name,
            type: 'note',
            description: '메모가 추가되었습니다',
            metadata: { note: truncate(note, 100) }
        });

        return true;
    }

    // Check for duplicate
    findDuplicate(email, phone) {
        return this.candidates.find(c =>
            (email && c.email.toLowerCase() === email.toLowerCase()) ||
            (phone && c.phone.replace(/\D/g, '') === phone.replace(/\D/g, ''))
        );
    }

    // Bulk import candidates
    bulkImport(candidatesData, skipDuplicates = true) {
        const results = {
            imported: 0,
            skipped: 0,
            updated: 0,
            errors: []
        };

        candidatesData.forEach((data, index) => {
            try {
                // Validate required fields
                if (!data.email && !data.phone) {
                    results.errors.push(`Row ${index + 1}: 이메일 또는 연락처가 필요합니다`);
                    results.skipped++;
                    return;
                }

                // Check for duplicates
                const duplicate = this.findDuplicate(data.email, data.phone);

                if (duplicate) {
                    if (skipDuplicates) {
                        results.skipped++;
                        return;
                    } else {
                        // Update existing candidate
                        this.updateCandidate(duplicate.id, data);
                        results.updated++;
                        return;
                    }
                }

                // Add new candidate
                this.addCandidate(data);
                results.imported++;
            } catch (error) {
                results.errors.push(`Row ${index + 1}: ${error.message}`);
            }
        });

        return results;
    }

    // Add activity log
    addActivity(activityData) {
        const activity = {
            id: generateId(),
            candidateId: activityData.candidateId,
            candidateName: activityData.candidateName,
            type: activityData.type,
            description: activityData.description,
            metadata: activityData.metadata || {},
            timestamp: new Date().toISOString()
        };

        this.activities.unshift(activity); // Add to beginning

        // Keep only last 1000 activities
        if (this.activities.length > 1000) {
            this.activities = this.activities.slice(0, 1000);
        }

        this.saveActivities();
        return activity;
    }

    // Get activities for candidate
    getCandidateActivities(candidateId) {
        return this.activities.filter(a => a.candidateId === candidateId);
    }

    // Get all activities
    getAllActivities(limit = 100) {
        return this.activities.slice(0, limit);
    }

    // Get statistics
    getStatistics() {
        const total = this.candidates.length;
        const byStage = {};
        const byEvaluation = {};

        this.candidates.forEach(candidate => {
            byStage[candidate.stage] = (byStage[candidate.stage] || 0) + 1;
            byEvaluation[candidate.evaluation] = (byEvaluation[candidate.evaluation] || 0) + 1;
        });

        // Calculate average time in each stage
        const now = new Date();
        const avgTimeByStage = {};

        Object.keys(byStage).forEach(stage => {
            const stageCandidates = this.candidates.filter(c => c.stage === stage);
            const totalDays = stageCandidates.reduce((sum, c) => {
                const days = Math.floor((now - new Date(c.updatedAt)) / (1000 * 60 * 60 * 24));
                return sum + days;
            }, 0);
            avgTimeByStage[stage] = stageCandidates.length > 0 ? Math.round(totalDays / stageCandidates.length) : 0;
        });

        return {
            total,
            byStage,
            byEvaluation,
            avgTimeByStage,
            recentActivities: this.getAllActivities(10)
        };
    }

    // Search candidates
    searchCandidates(query) {
        if (!query) return this.getAllCandidates();

        const lowerQuery = query.toLowerCase();
        return this.candidates.filter(c =>
            c.name.toLowerCase().includes(lowerQuery) ||
            c.email.toLowerCase().includes(lowerQuery) ||
            (c.phone && c.phone.includes(lowerQuery)) ||
            (c.position && c.position.toLowerCase().includes(lowerQuery))
        );
    }

    // Clear all data (for testing)
    clearAllData() {
        this.candidates = [];
        this.activities = [];
        this.saveCandidates();
        this.saveActivities();
    }
}

// Create global instance
const dataManager = new DataManager();
