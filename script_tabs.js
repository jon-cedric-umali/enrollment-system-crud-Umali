document.addEventListener('DOMContentLoaded', () => {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const sections = {
    students: document.querySelector('.students-content'),
    programs: document.querySelector('.programs-content'),
    years_semesters: document.querySelector('.years-semesters-content'),
    subjects: document.querySelector('.subjects-content'),
    enrollments: document.querySelector('.enrollments-content'),

  };

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const tab = btn.dataset.tab;
      Object.keys(sections).forEach(k => {
        const el = sections[k];
        if (!el) return;
        el.style.display = (k === tab) ? '' : 'none';
      });
    });
  });
});