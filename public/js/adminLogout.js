document.getElementById('logout-btn')?.addEventListener('click', async function() {
  try {
    const response = await fetch('/api/v1/users/logout', {
      method: 'GET'
    });

    if (response.ok) {
      window.location.href = '/';
    } else {
      alert('Error logging out');
    }
  } catch (error) {
    console.error('Logout error:', error);
    alert('Error logging out');
  }
});
