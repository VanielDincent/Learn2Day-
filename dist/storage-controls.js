const confirmation = document.querySelector('dialog');
document.querySelector('#clear').onclick = () => {
  confirmation.returnValue = '';
  confirmation.showModal();
};
confirmation.addEventListener('close', () => {
  if (confirmation.returnValue !== 'clear') return;
  localStorage.removeItem('l2d-topics');
  localStorage.removeItem('l2d-language');
  document.querySelector('#result').textContent = 'Saved workspace cleared. The starter curriculum is ready for your next visit.';
});
