/* ===== VOS Init ===== */
document.addEventListener('DOMContentLoaded', () => {
  // Set user name on lock/start if present
  try {
    // Ensure state loaded lazily
    if (!VOS.state) VOS.loadState();
    if (VOS.state && VOS.state.user) {
      const lockName = document.getElementById('lock-name');
      const startName = document.getElementById('start-username');
      if (lockName) lockName.textContent = VOS.state.user.name;
      if (startName) startName.textContent = VOS.state.user.name;
    }
    // lock avatar initial
    const lockAvatar = document.getElementById('lock-avatar');
    if (lockAvatar && VOS.state && VOS.state.user) {
      lockAvatar.textContent = (VOS.state.user.name || 'V')[0].toUpperCase();
    }
    const startAvatar = document.getElementById('start-avatar');
    if (startAvatar && VOS.state && VOS.state.user) {
      startAvatar.textContent = (VOS.state.user.name || 'V')[0].toUpperCase();
    }
  } catch (e) { console.warn(e); }

  // accent application
  if (VOS.state && VOS.state.accent) {
    document.documentElement.style.setProperty('--accent', VOS.state.accent);
  }
  // animations toggle?
  // start boot sequence
  VOS.boot();
});