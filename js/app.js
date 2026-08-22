/* ==========================================================================
   DAYFLOW HRMS - Main Application Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Components & Listeners
  Modal.initListeners();
  Sidebar.init();

  // Initial State Render
  renderApp(store.getState());

  // Subscribe to store updates
  store.subscribe(state => {
    renderApp(state);
  });

  // Setup Event Handlers
  setupNavigation();
  setupProfileEditForm();
  setupLeaveApplicationForm();
  setupDocumentSearch();
  setupQuickActions();
});

// View Router
function navigateToView(viewId) {
  const currentActive = document.querySelector('.page-view.active');
  const targetView = document.getElementById(`view-${viewId}`);

  if (targetView && targetView !== currentActive) {
    if (currentActive) currentActive.classList.remove('active');
    targetView.classList.add('active');
    Sidebar.setActive(viewId);
    Sidebar.closeMobile();

    // Scroll top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function setupNavigation() {
  document.querySelectorAll('[data-view]').forEach(element => {
    element.addEventListener('click', (e) => {
      e.preventDefault();
      const viewId = element.getAttribute('data-view');

      if (viewId === 'logout') {
        Modal.open('modal-logout');
        return;
      }

      navigateToView(viewId);
    });
  });

  // Logout confirm button
  const confirmLogoutBtn = document.getElementById('btnConfirmLogout');
  if (confirmLogoutBtn) {
    confirmLogoutBtn.addEventListener('click', () => {
      Modal.close('modal-logout');
      Toast.show({
        title: "Logged Out",
        message: "You have been safely logged out of Dayflow HRMS.",
        type: "info"
      });
      navigateToView('login');
    });
  }

  // Login button return
  const btnReturnLogin = document.getElementById('btnReturnLogin');
  if (btnReturnLogin) {
    btnReturnLogin.addEventListener('click', () => {
      navigateToView('dashboard');
      Toast.show({
        title: "Welcome Back, Harsith!",
        message: "Logged in successfully to Employee Module.",
        type: "success"
      });
    });
  }
}

/* ==========================================================================
   Renders
   ========================================================================== */
function renderApp(state) {
  renderDashboard(state);
  renderProfile(state);
  renderDocuments(state.documents);
}

// 1. Dashboard View Render
function renderDashboard(state) {
  // Today's Attendance Summary Card
  const attCheckIn = document.getElementById('summaryCheckIn');
  const attCheckOut = document.getElementById('summaryCheckOut');
  const btnToggleCheckOut = document.getElementById('btnToggleCheckOut');

  if (attCheckIn) attCheckIn.textContent = state.todayAttendance.checkIn;
  if (attCheckOut) attCheckOut.textContent = state.todayAttendance.checkOut;

  if (btnToggleCheckOut) {
    if (state.todayAttendance.checkOut !== '--:--') {
      btnToggleCheckOut.textContent = 'Checked Out';
      btnToggleCheckOut.classList.replace('btn-outline', 'btn-secondary');
      btnToggleCheckOut.disabled = true;
    } else {
      btnToggleCheckOut.textContent = 'Check Out Now';
      btnToggleCheckOut.disabled = false;
    }

    btnToggleCheckOut.onclick = () => {
      store.toggleCheckOut();
      Toast.show({
        title: "Check-Out Logged",
        message: `Successfully logged check-out for today.`,
        type: "success"
      });
    };
  }

  // Leave Balances Summary Card
  const paidLeaveVal = document.getElementById('summaryPaidLeave');
  const sickLeaveVal = document.getElementById('summarySickLeave');
  if (paidLeaveVal) paidLeaveVal.textContent = `${state.leaveBalance.paidLeave} days`;
  if (sickLeaveVal) sickLeaveVal.textContent = `${state.leaveBalance.sickLeave} days`;

  // Leave Requests Summary Card
  const pendingRequests = document.getElementById('summaryPendingLeave');
  const approvedRequests = document.getElementById('summaryApprovedLeave');
  if (pendingRequests) pendingRequests.textContent = state.leaveRequestsSummary.pending;
  if (approvedRequests) approvedRequests.textContent = state.leaveRequestsSummary.approved;

  // Monthly Salary Card
  const salaryVal = document.getElementById('summaryNetSalary');
  if (salaryVal) salaryVal.textContent = `${state.salary.currency}${state.salary.net.toLocaleString()}`;

  // Today's Activity Feed
  const activityListContainer = document.getElementById('activityFeedList');
  if (activityListContainer) {
    activityListContainer.innerHTML = state.activities.map(act => `
      <div class="activity-item">
        <div class="activity-icon-badge">
          <i class="fas ${act.icon || 'fa-info-circle'}"></i>
        </div>
        <div class="activity-details">
          <div class="activity-title">${act.title}</div>
          <div class="activity-desc">${act.desc}</div>
        </div>
        <div class="activity-time">${act.time}</div>
      </div>
    `).join('');
  }

  // Side & Top Avatar Sync
  document.querySelectorAll('.user-avatar-sm').forEach(img => {
    img.src = state.profilePicture;
  });
  document.querySelectorAll('.user-mini-name').forEach(name => {
    name.textContent = state.fullName;
  });
}

// 2. My Profile View Render
function renderProfile(state) {
  // Header Profile Card
  const profileAvatar = document.getElementById('profileHeaderAvatar');
  const profileName = document.getElementById('profileHeaderName');
  const profileDesignation = document.getElementById('profileHeaderDesignation');
  const profileEmpId = document.getElementById('profileHeaderEmpId');
  const profileDept = document.getElementById('profileHeaderDept');

  if (profileAvatar) profileAvatar.src = state.profilePicture;
  if (profileName) profileName.textContent = state.fullName;
  if (profileDesignation) profileDesignation.textContent = state.designation;
  if (profileEmpId) profileEmpId.textContent = state.employeeId;
  if (profileDept) profileDept.textContent = state.department;

  // Personal Information
  const pName = document.getElementById('infoFullName');
  const pEmail = document.getElementById('infoEmail');
  const pPhone = document.getElementById('infoPhone');
  const pDob = document.getElementById('infoDob');
  const pAddress = document.getElementById('infoAddress');

  if (pName) pName.textContent = state.fullName;
  if (pEmail) pEmail.textContent = state.email;
  if (pPhone) pPhone.textContent = state.phone;
  if (pDob) pDob.textContent = state.dob;
  if (pAddress) pAddress.textContent = state.address;

  // Job Information (Read-Only)
  const jEmpId = document.getElementById('infoEmpId');
  const jDept = document.getElementById('infoDept');
  const jDesig = document.getElementById('infoDesignation');
  const jJoining = document.getElementById('infoJoiningDate');
  const jEmpType = document.getElementById('infoEmploymentType');
  const jManager = document.getElementById('infoManager');

  if (jEmpId) jEmpId.textContent = state.employeeId;
  if (jDept) jDept.textContent = state.department;
  if (jDesig) jDesig.textContent = state.designation;
  if (jJoining) jJoining.textContent = state.joiningDate;
  if (jEmpType) jEmpType.textContent = state.employmentType;
  if (jManager) jManager.textContent = state.manager;

  // Salary Information (Read-Only)
  const sBasic = document.getElementById('salBasic');
  const sAllowances = document.getElementById('salAllowances');
  const sDeductions = document.getElementById('salDeductions');
  const sNet = document.getElementById('salNet');

  if (sBasic) sBasic.textContent = `${state.salary.currency}${state.salary.basic.toLocaleString()}`;
  if (sAllowances) sAllowances.textContent = `${state.salary.currency}${state.salary.allowances.toLocaleString()}`;
  if (sDeductions) sDeductions.textContent = `-${state.salary.currency}${state.salary.deductions.toLocaleString()}`;
  if (sNet) sNet.textContent = `${state.salary.currency}${state.salary.net.toLocaleString()}`;
}

// 3. Render Documents Catalog
function renderDocuments(documents) {
  const docContainer = document.getElementById('documentsGrid');
  if (!docContainer) return;

  if (documents.length === 0) {
    docContainer.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: var(--text-muted);">
        <i class="fas fa-folder-open" style="font-size: 2.5rem; margin-bottom: 0.5rem;"></i>
        <p>No documents found matching your search.</p>
      </div>
    `;
    return;
  }

  docContainer.innerHTML = documents.map(doc => `
    <div class="doc-card">
      <div class="doc-card-top">
        <div class="doc-icon-box">
          <i class="fas fa-file-pdf"></i>
        </div>
        <div class="doc-meta">
          <div class="doc-title">${doc.name}</div>
          <div class="doc-sub">${doc.category} • ${doc.fileSize}</div>
        </div>
      </div>
      <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.5rem;">
        Uploaded: ${doc.uploadDate}
      </div>
      <div>
        <span class="badge badge-success">
          <span class="badge-dot"></span> ${doc.uploadStatus}
        </span>
      </div>
      <div class="doc-actions">
        <button class="btn btn-secondary btn-sm" onclick="openDocumentPreview('${doc.id}')" style="flex: 1;">
          <i class="fas fa-eye"></i> View
        </button>
        <button class="btn btn-outline btn-sm" onclick="downloadDocument('${doc.name}')">
          <i class="fas fa-download"></i> Download
        </button>
      </div>
    </div>
  `).join('');
}

// Search & Filter Documents
function setupDocumentSearch() {
  const searchInput = document.getElementById('docSearchInput');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = store.getState().documents.filter(doc => 
      doc.name.toLowerCase().includes(query) || 
      doc.category.toLowerCase().includes(query)
    );
    renderDocuments(filtered);
  });
}

// Global Document Handlers
window.openDocumentPreview = function(docId) {
  const doc = store.getState().documents.find(d => d.id === docId);
  if (!doc) return;

  const titleEl = document.getElementById('docViewerTitle');
  const bodyEl = document.getElementById('docViewerBody');

  if (titleEl) titleEl.textContent = doc.name;
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="doc-preview-viewport">
        <div class="doc-preview-paper">
          <div class="preview-watermark">Dayflow HRMS • Confidential Employee Record</div>
          <h3 style="font-size: 1.25rem; margin-bottom: 0.5rem; color: var(--primary-dark);">${doc.name}</h3>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1.5rem;">
            Document ID: ${doc.id} | Issued to EMP001 (Harsith)
          </p>
          <div style="padding: 1rem; background-color: var(--bg-app); border-radius: var(--radius-sm); font-size: 0.875rem; margin-bottom: 1.5rem; line-height: 1.6;">
            ${doc.contentSummary}
          </div>
          <div style="font-size: 0.8rem; color: var(--text-muted); display: flex; justify-content: space-between; border-top: 1px dashed var(--border-color); padding-top: 1rem;">
            <span>Category: <strong>${doc.category}</strong></span>
            <span>Status: <strong style="color: var(--success);">${doc.uploadStatus}</strong></span>
          </div>
        </div>
      </div>
    `;
  }

  Modal.open('modal-document-viewer');
};

window.downloadDocument = function(docName) {
  Toast.show({
    title: "Download Started",
    message: `Downloading "${docName}" to your device...`,
    type: "success"
  });
};

/* ==========================================================================
   Profile Edit Form Handlers
   ========================================================================== */
function setupProfileEditForm() {
  const editBtn = document.getElementById('btnEditProfile');
  const avatarTrigger = document.getElementById('avatarEditTrigger');
  const form = document.getElementById('formEditProfile');

  const openFormModal = () => {
    const state = store.getState();
    // Populate editable fields
    document.getElementById('editPhone').value = state.phone;
    document.getElementById('editAddress').value = state.address;
    document.getElementById('editAvatarPreview').src = state.profilePicture;

    // Read-only disabled fields verification
    document.getElementById('editEmpId').value = state.employeeId;
    document.getElementById('editDept').value = state.department;
    document.getElementById('editDesignation').value = state.designation;
    document.getElementById('editSalary').value = `${state.salary.currency}${state.salary.net.toLocaleString()}/mo`;
    document.getElementById('editJoiningDate').value = state.joiningDate;

    Modal.open('modal-edit-profile');
  };

  if (editBtn) editBtn.addEventListener('click', openFormModal);
  if (avatarTrigger) avatarTrigger.addEventListener('click', openFormModal);

  // Avatar file upload live preview
  const fileInput = document.getElementById('editAvatarInput');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          document.getElementById('editAvatarPreview').src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Form Submit
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const newPhone = document.getElementById('editPhone').value.trim();
      const newAddress = document.getElementById('editAddress').value.trim();
      const newAvatarSrc = document.getElementById('editAvatarPreview').src;

      if (!newPhone || !newAddress) {
        Toast.show({
          title: "Validation Error",
          message: "Please fill out both phone number and address.",
          type: "error"
        });
        return;
      }

      // Save updated details to state
      store.updateEditableProfile({
        phone: newPhone,
        address: newAddress,
        profilePicture: newAvatarSrc
      });

      Modal.close('modal-edit-profile');

      // Success Notification
      Toast.show({
        title: "Profile Saved Successfully!",
        message: "Your phone number and address have been updated.",
        type: "success"
      });
    });
  }
}

/* ==========================================================================
   Leave Application Form Handlers
   ========================================================================== */
function setupLeaveApplicationForm() {
  const form = document.getElementById('formApplyLeave');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const type = document.getElementById('leaveType').value;
    const startDate = document.getElementById('leaveStartDate').value;
    const endDate = document.getElementById('leaveEndDate').value;
    const reason = document.getElementById('leaveReason').value.trim();

    if (!startDate || !endDate || !reason) {
      Toast.show({
        title: "Incomplete Request",
        message: "Please complete all leave dates and reason.",
        type: "error"
      });
      return;
    }

    store.addLeaveRequest({ type, startDate, endDate, reason });
    Modal.close('modal-apply-leave');

    Toast.show({
      title: "Leave Request Submitted",
      message: `Your ${type} request has been sent to HR for approval.`,
      type: "success"
    });

    form.reset();
  });
}

/* ==========================================================================
   Quick Actions Setup
   ========================================================================== */
function setupQuickActions() {
  const qaProfile = document.getElementById('qaViewProfile');
  const qaAttendance = document.getElementById('qaCheckAttendance');
  const qaApplyLeave = document.getElementById('qaApplyLeave');
  const qaPayroll = document.getElementById('qaViewPayroll');

  if (qaProfile) qaProfile.onclick = () => navigateToView('profile');
  if (qaAttendance) qaAttendance.onclick = () => navigateToView('attendance');
  if (qaApplyLeave) qaApplyLeave.onclick = () => Modal.open('modal-apply-leave');
  if (qaPayroll) qaPayroll.onclick = () => navigateToView('payroll');
}
