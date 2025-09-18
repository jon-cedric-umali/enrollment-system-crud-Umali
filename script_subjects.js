(() => {
  const BASE_API_PATH = '/enrollment-system-crud-Umali/api';
  const apiBaseUrl = `${BASE_API_PATH}/subjects`;

  let subjectsTableBody, addSubjectBtn;
  let yearsCache = [];

  document.addEventListener('DOMContentLoaded', () => {
    subjectsTableBody = document.querySelector('#subjectsTable tbody');
    addSubjectBtn = document.getElementById('addSubjectBtn');

    if (!subjectsTableBody || !addSubjectBtn) {
      console.warn('Subjects tab required DOM elements not found');
      return;
    }

    loadYears();
    loadSubjects();

    addSubjectBtn.addEventListener('click', openAddSubjectModal);

    setupInlineEditing(subjectsTableBody);
    setupDelete(subjectsTableBody);
  });

  async function loadYears() {
    try {
      const res = await fetch(`${BASE_API_PATH}/years_semesters/getYears.php`);
      const data = await res.json();
      if (data.success) {
        yearsCache = data.data || [];
      } else {
        console.warn('Failed to load years:', data.message);
      }
    } catch (err) {
      console.error('Error loading years:', err);
    }
  }

  async function loadSubjects() {
    try {
      const res = await fetch(`${apiBaseUrl}/getSubjects.php`);
      const data = await res.json();
      if (data.success) {
        renderSubjectsTable(data.data || []);
      } else {
        subjectsTableBody.innerHTML = `<tr><td colspan="6">Failed to load subjects</td></tr>`;
      }
    } catch (err) {
      console.error('Error loading subjects:', err);
      subjectsTableBody.innerHTML = `<tr><td colspan="6">Error loading subjects</td></tr>`;
    }
  }

  function renderSubjectsTable(subjects) {
    subjectsTableBody.innerHTML = '';
    subjects.forEach(sub => {
      const year = yearsCache.find(y => y.year_id.toString() === sub.year_id.toString());
      const academicYear = year ? `${year.year_from} - ${year.year_to}` : 'Unknown';
      const tr = document.createElement('tr');
      tr.dataset.subjectId = sub.subject_id;
      tr.dataset.semId = sub.sem_id;
      tr.dataset.yearId = sub.year_id;
      tr.innerHTML = `
        <td>${sub.subject_id}</td>
        <td contenteditable="true" data-field="subject_name">${sub.subject_name}</td>
        <td>${sub.sem_id}</td>
        <td>${sub.sem_name}</td>
        <td>${academicYear}</td>
        <td><button class="action-btn delete-btn">Delete</button></td>
      `;
      subjectsTableBody.appendChild(tr);
    });
  }

  function setupInlineEditing(tableBody) {
    let originalContent = '';
    let editingSubjectId = null;

    tableBody.addEventListener('focus', e => {
      if (e.target.hasAttribute('contenteditable') && e.target.dataset.field === 'subject_name') {
        originalContent = e.target.textContent.trim();
        const tr = e.target.closest('tr');
        editingSubjectId = tr.dataset.subjectId;
      }
    }, true);

    tableBody.addEventListener('blur', async e => {
      if (!e.target.hasAttribute('contenteditable') || e.target.dataset.field !== 'subject_name') return;

      const newValue = e.target.textContent.trim();
      if (newValue === originalContent) return;

      if (!editingSubjectId) return;

      try {
        const res = await fetch(`${apiBaseUrl}/updateSubject.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subject_id: editingSubjectId, subject_name: newValue })
        });
        const data = await res.json();
        if (!data.success) {
          alert('Failed to update subject: ' + (data.message || 'Unknown error'));
          loadSubjects();
        }
      } catch (err) {
        alert('Network error updating subject: ' + err.message);
        loadSubjects();
      }
    }, true);

    tableBody.addEventListener('keydown', e => {
      if (e.key === "Enter" && e.target.hasAttribute('contenteditable') && e.target.dataset.field === 'subject_name') {
        e.preventDefault();
        e.target.blur();
      }
    });
  }

  function setupDelete(tableBody) {
    tableBody.addEventListener('click', e => {
      if (!e.target.classList.contains('delete-btn')) return;
      const tr = e.target.closest('tr');
      const subjectId = tr.dataset.subjectId;
      openDeleteConfirm(subjectId);
    });
  }

  function openAddSubjectModal() {
    const modal = document.createElement('div');
    modal.classList.add('modal-overlay');
    modal.innerHTML = `
      <div class="modal-content">
        <h2>Add Subject</h2>
        <form id="subjectForm">
          <label>Subject ID</label>
          <input type="number" name="subject_id" required />
          <label>Subject Name</label>
          <input type="text" name="subject_name" required />
          <label>Academic Year</label>
          <select name="year_id" required>
            <option value="">Select Academic Year</option>
            ${yearsCache.map(y => `<option value="${y.year_id}">${y.year_from} - ${y.year_to}</option>`).join('')}
          </select>
          <label>Semester</label>
          <select name="sem_id" required disabled>
            <option value="">Select Semester</option>
          </select>
          <div class="modal-buttons">
            <button type="submit" class="btn orange">Add</button>
            <button type="button" class="btn cancel-btn">Cancel</button>
          </div>
          <div class="error-message"></div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);

    const form = modal.querySelector('#subjectForm');
    const yearSelect = form.year_id;
    const semSelect = form.sem_id;
    const errorDiv = modal.querySelector('.error-message');
    const cancelBtn = modal.querySelector('.cancel-btn');

    cancelBtn.addEventListener('click', () => document.body.removeChild(modal));

    yearSelect.addEventListener('change', async () => {
      semSelect.disabled = true;
      semSelect.innerHTML = '<option>Loading semesters...</option>';
      if (!yearSelect.value) {
        semSelect.innerHTML = '<option value="">Select Semester</option>';
        semSelect.disabled = true;
        return;
      }
      try {
        const res = await fetch(`${BASE_API_PATH}/years_semesters/getSemesters.php?year_id=${yearSelect.value}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          semSelect.disabled = false;
          semSelect.innerHTML = '<option value="">Select Semester</option>';
          data.data.forEach(sem => {
            const option = document.createElement('option');
            option.value = sem.sem_id;
            option.textContent = sem.sem_name;
            semSelect.appendChild(option);
          });
        } else {
          semSelect.innerHTML = '<option value="">No semesters available</option>';
          semSelect.disabled = true;
        }
      } catch (err) {
        semSelect.innerHTML = '<option value="">Error loading semesters</option>';
        semSelect.disabled = true;
        console.error(err);
      }
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      errorDiv.textContent = '';

      const formData = new FormData(form);
      const payload = {
        subject_id: formData.get('subject_id').trim(),
        subject_name: formData.get('subject_name').trim(),
        sem_id: formData.get('sem_id')
      };

      if (!payload.sem_id) {
        errorDiv.textContent = 'Please select a semester.';
        return;
      }

      try {
        const res = await fetch(`${apiBaseUrl}/addSubject.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.success) {
          document.body.removeChild(modal);
          loadSubjects();
        } else {
          errorDiv.textContent = data.message || 'Failed to add subject.';
        }
      } catch (err) {
        errorDiv.textContent = 'Network error: ' + err.message;
      }
    });
  }

  function openDeleteConfirm(subjectId) {
    const modal = document.createElement('div');
    modal.classList.add('modal-overlay');
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Confirm Delete</h3>
        <p>Are you sure you want to delete this subject?</p>
        <div class="modal-buttons">
          <button id="confirmDeleteBtn" class="btn red">Yes</button>
          <button id="cancelDeleteBtn" class="btn">No</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector('#confirmDeleteBtn').addEventListener('click', async () => {
      try {
        const res = await fetch(`${apiBaseUrl}/deleteSubject.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: subjectId })
        });
        const data = await res.json();
        if (data.success) {
          document.body.removeChild(modal);
          loadSubjects();
        } else {
          alert('Failed to delete subject: ' + (data.message || 'Unknown error'));
        }
      } catch (err) {
        alert('Network error deleting subject: ' + err.message);
      }
    });

    modal.querySelector('#cancelDeleteBtn').addEventListener('click', () => {
      document.body.removeChild(modal);
    });
  }
})();
