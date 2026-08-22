/* ==========================================================================
   DAYFLOW HRMS - State Store
   ========================================================================== */

class AppStore {
  constructor() {
    this.STORAGE_KEY = 'dayflow_employee_state';
    this.listeners = [];
    this.state = this.loadState();
  }

  loadState() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved state, using default data', e);
      }
    }
    return JSON.parse(JSON.stringify(initialEmployeeData));
  }

  saveState() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    this.notify();
  }

  getState() {
    return this.state;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(listener => listener(this.state));
  }

  // Action: Edit Editable Profile Fields (Phone, Address, Profile Picture)
  updateEditableProfile({ phone, address, profilePicture }) {
    if (phone !== undefined) this.state.phone = phone;
    if (address !== undefined) this.state.address = address;
    if (profilePicture !== undefined) this.state.profilePicture = profilePicture;

    // Add activity log
    this.state.activities.unshift({
      id: `act-${Date.now()}`,
      type: 'profile',
      title: 'Profile Updated',
      desc: 'Updated contact information & profile details.',
      time: 'Just Now',
      icon: 'fa-user-edit'
    });

    this.saveState();
  }

  // Action: Attendance Check-Out toggle
  toggleCheckOut() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    if (this.state.todayAttendance.checkOut === '--:--') {
      this.state.todayAttendance.checkOut = timeStr;
      this.state.activities.unshift({
        id: `act-${Date.now()}`,
        type: 'attendance',
        title: 'Checked Out',
        desc: `Logged check-out time at ${timeStr}.`,
        time: 'Just Now',
        icon: 'fa-sign-out-alt'
      });
    } else {
      this.state.todayAttendance.checkOut = '--:--';
    }
    
    this.saveState();
  }

  // Action: Apply New Leave Request
  addLeaveRequest({ type, startDate, endDate, reason }) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    const newRequest = {
      id: `LR-${Math.floor(100 + Math.random() * 900)}`,
      type,
      startDate,
      endDate,
      days: diffDays,
      reason,
      status: 'Pending',
      appliedOn: new Date().toISOString().split('T')[0]
    };

    this.state.leaveRequests.unshift(newRequest);
    this.state.leaveRequestsSummary.pending += 1;

    this.state.activities.unshift({
      id: `act-${Date.now()}`,
      type: 'leave',
      title: `Applied for ${type}`,
      desc: `${diffDays} day(s) requested from ${startDate} to ${endDate}.`,
      time: 'Just Now',
      icon: 'fa-calendar-plus'
    });

    this.saveState();
    return newRequest;
  }

  // Action: Reset State to Initial Defaults
  resetState() {
    this.state = JSON.parse(JSON.stringify(initialEmployeeData));
    this.saveState();
  }
}

const store = new AppStore();
