// Activity Log Module - Displays timeline of all activities

class ActivityLog {
    constructor() {
        this.activities = [];
    }

    renderActivityLog(containerId, candidateId = null) {
        const container = document.getElementById(containerId);
        if (!container) return;

        clearElement(container);

        // Get activities
        this.activities = candidateId
            ? dataManager.getCandidateActivities(candidateId)
            : dataManager.getAllActivities(50);

        if (this.activities.length === 0) {
            container.innerHTML = `
        <div class="empty-state">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
          </svg>
          <h3>활동 내역이 없습니다</h3>
          <p>지원자 활동이 여기에 표시됩니다</p>
        </div>
      `;
            return;
        }

        const timeline = document.createElement('div');
        timeline.className = 'activity-timeline';

        this.activities.forEach(activity => {
            const item = this.createActivityItem(activity);
            timeline.appendChild(item);
        });

        container.appendChild(timeline);
    }

    createActivityItem(activity) {
        const item = document.createElement('div');
        item.className = 'activity-item';

        const typeIcons = {
            created: '<svg class="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>',
            stage_change: '<svg class="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>',
            evaluation: '<svg class="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
            interview: '<svg class="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>',
            note: '<svg class="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>',
            deleted: '<svg class="meta-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>'
        };

        item.innerHTML = `
      <div class="activity-header">
        <div class="flex items-center gap-sm">
          ${typeIcons[activity.type] || typeIcons.note}
          <span class="activity-title">${activity.candidateName || '시스템'}</span>
        </div>
        <span class="activity-time">${formatRelativeTime(activity.timestamp)}</span>
      </div>
      <div class="activity-description">${activity.description}</div>
    `;

        return item;
    }

    refresh() {
        // Refresh all rendered activity logs
        const containers = document.querySelectorAll('[data-activity-log]');
        containers.forEach(container => {
            const candidateId = container.dataset.candidateId || null;
            this.renderActivityLog(container.id, candidateId);
        });
    }
}

// Initialize activity log
const activityLog = new ActivityLog();
window.activityLog = activityLog;
