(() => {
  const apiBaseUrl = 'api/years_semesters';
  let yearsTableBody, semestersTableBody;
  let addYearBtn, addSemesterBtn;
  let yearsCache = [];
  let initialized = false;

  document.addEventListener('DOMContentLoaded', () => {
    // initialize immediately if Years & Semesters tab already active
    const activeTabBtn = document.querySelector('.tab-btn.active');
    if (activeTabBtn && activeTabBtn.dataset.tab === 'years_semesters') {
      initYearsSemesters();
    }

    // listen for tab clicks and initialize when the years_semesters tab is first opened
    document.querySelectorAll('.tab-btn').forEach(button => {
      button.addEventListener('click', () => {
        if (!initialized && button.dataset.tab === 'years_semesters') {
          initYearsSemesters();
        }
      });
    });
  });

  async function fetchJson(url, opts) {
    const res = await fetch(url, opts);
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status} ${res.statusText} - ${txt}`);
    }
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      const txt = await res.text().catch(() => '');
      throw new Error('Expected JSON response but got: ' + txt.slice(0, 500));
    }
    return res.json();
  }

  function initYearsSemesters() {
    initialized = true;

    const section = document.querySelector('#yearsSemestersSection') || document;
    yearsTableBody = section.querySelector('#yearsTable tbody');
    semestersTableBody = section.querySelector('#semestersTable tbody');
    addYearBtn = document.getElementById('addYearBtn') || section.querySelector('#addYearBtn');
    addSemesterBtn = document.getElementById('addSemesterBtn') || section.querySelector('#addSemesterBtn');

    if (!yearsTableBody || !semestersTableBody || !addYearBtn || !addSemesterBtn) {
      console.warn('Year/Semester elements not found. Ensure HTML includes #yearsTable, #semestersTable and add buttons inside #yearsSemestersSection.');
      return;
    }

    loadYears();
    loadSemesters();

    addYearBtn.addEventListener('click', openAddYearModal);
    addSemesterBtn.addEventListener('click', openAddSemesterModal);

    setupInlineEditing(yearsTableBody, 'year');
    setupInlineEditing(semestersTableBody, 'semester');

    setupDelete(yearsTableBody);
    setupDelete(semestersTableBody);
  }

  async function loadYears() {
    try {
      const data = await fetchJson(`${apiBaseUrl}/getYears.php`);
      if (data.success) {
        yearsCache = data.data || [];
        renderYearsTable(yearsCache);
      } else {
        yearsTableBody.innerHTML = `<tr><td colspan="4">Failed to load years</td></tr>`;
      }
    } catch (e) {
      console.error('Error loading years:', e);
      yearsTableBody.innerHTML = `<tr><td colspan="4">Error loading years</td></tr>`;
    }
  }

  async function loadSemesters() {
    try {
      const data = await fetchJson(`${apiBaseUrl}/getSemesters.php`);
      if (data.success) {
        renderSemestersTable(data.data || []);
      } else {
        semestersTableBody.innerHTML = `<tr><td colspan="4">Failed to load semesters</td></tr>`;
      }
    } catch (e) {
      console.error('Error loading semesters:', e);
      semestersTableBody.innerHTML = `<tr><td colspan="4">Error loading semesters</td></tr>`;
    }
  }

  function renderYearsTable(years) {
    yearsTableBody.innerHTML = '';
    years.forEach(year => {
      const tr = document.createElement('tr');
      tr.dataset.yearId = String(year.year_id);
      tr.innerHTML = `
        <td>${year.year_id}</td>
        <td contenteditable="true" data-field="year_from">${year.year_from}</td>
        <td contenteditable="true" data-field="year_to">${year.year_to}</td>
        <td><button class="action-btn delete-btn orange">Delete</button></td>
      `;
      yearsTableBody.appendChild(tr);
    });
  }

  function renderSemestersTable(semesters) {
    semestersTableBody.innerHTML = '';
    semesters.forEach(sem => {
      const year = yearsCache.find(y => String(y.year_id) === String(sem.year_id));
      const academicYear = year ? `${year.year_from} - ${year.year_to}` : 'Unknown';
      const tr = document.createElement('tr');
      tr.dataset.semId = String(sem.sem_id);
      tr.innerHTML = `
        <td>${sem.sem_id}</td>
        <td contenteditable="true" data-field="sem_name">${sem.sem_name}</td>
        <td>${academicYear}</td>
        <td><button class="action-btn delete-btn orange">Delete</button></td>
      `;
      semestersTableBody.appendChild(tr);
    });
  }

  function setupInlineEditing(tableBody, type) {
    let originalContent = '';
    let editingId = null;
    let editingField = null;

    tableBody.addEventListener('focus', e => {
      if (e.target.hasAttribute('contenteditable')) {
        originalContent = e.target.textContent.trim();
        const tr = e.target.closest('tr');
        editingField = e.target.dataset.field;
        editingId = type === 'year' ? tr.dataset.yearId : tr.dataset.semId;
      }
    }, true);

    tableBody.addEventListener('blur', async e => {
      const target = e.target;
      if (!target.hasAttribute('contenteditable')) return;
      const newValue = target.textContent.trim();
      if (newValue === originalContent) return;
      if (!editingId) return;

      let payload = {};
      let url = '';

      if (type === 'year' && (editingField === 'year_from' || editingField === 'year_to')) {
        const tr = target.closest('tr');
        const yearFromCell = tr.querySelector('[data-field="year_from"]').textContent.trim();
        const yearToCell = tr.querySelector('[data-field="year_to"]').textContent.trim();
        payload = {
          year_id: editingId,
          year_from: yearFromCell,
          year_to: yearToCell
        };
        url = `${apiBaseUrl}/updateYear.php`;
      } else if (type === 'semester' && editingField === 'sem_name') {
        payload = { sem_id: editingId, sem_name: newValue };
        url = `${apiBaseUrl}/updateSemester.php`;
      } else {
        return;
      }

      try {
        const data = await fetchJson(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!data.success) {
          alert('Update failed: ' + (data.message || 'Unknown error'));
        }
        await Promise.all([loadYears(), loadSemesters()]);
      } catch (err) {
        alert('Network error: ' + err.message);
        await Promise.all([loadYears(), loadSemesters()]);
      }
    }, true);

    tableBody.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.hasAttribute('contenteditable')) {
        e.preventDefault();
        e.target.blur();
      }
    });
  }

  function setupDelete(tableBody) {
    tableBody.addEventListener('click', e => {
      if (!e.target.classList.contains('delete-btn')) return;
      const row = e.target.closest('tr');
      const yearId = row ? row.dataset.yearId : undefined;
      const semId = row ? row.dataset.semId : undefined;
      if (semId) openDeleteConfirm('semester', semId);
      else if (yearId) openDeleteConfirm('year', yearId);
    });
  }

  function openAddYearModal() {
    const modal = document.createElement('div');
    modal.classList.add('modal-overlay');
    modal.innerHTML = `
      <div class="modal-content">
        <h2>Add Academic Year</h2>
        <form id="yearForm">
          <label>Year ID</label>
          <input type="number" name="year_id" required />
          <label>Year From</label>
          <input type="number" name="year_from" required />
          <label>Year To</label>
          <input type="number" name="year_to" required />
          <div class="modal-buttons">
            <button type="submit" class="btn orange">Save</button>
            <button type="button" class="btn cancel-btn">Cancel</button>
          </div>
          <div class="error-message"></div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    const form = modal.querySelector('#yearForm');
    const errorDiv = modal.querySelector('.error-message');
    const cancelBtn = modal.querySelector('.cancel-btn');
    cancelBtn.addEventListener('click', () => document.body.removeChild(modal));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      errorDiv.textContent = '';
      const formData = new FormData(form);
      const payload = {
        year_id: formData.get('year_id').trim(),
        year_from: formData.get('year_from').trim(),
        year_to: formData.get('year_to').trim()
      };
      try {
        const data = await fetchJson(`${apiBaseUrl}/addYear.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (data.success) {
          document.body.removeChild(modal);
          await loadYears();
        } else {
          errorDiv.textContent = data.message || 'Failed to add year.';
        }
      } catch (err) {
        errorDiv.textContent = 'Network error: ' + err.message;
      }
    });
  }

  function openAddSemesterModal() {
    if (yearsCache.length === 0) {
      alert('Please add at least one Academic Year first.');
      return;
    }
    const modal = document.createElement('div');
    modal.classList.add('modal-overlay');
    modal.innerHTML = `
      <div class="modal-content">
        <h2>Add Semester</h2>
        <form id="semesterForm">
          <label>Semester ID</label>
          <input type="number" name="sem_id" required />
          <label>Semester Name</label>
          <input type="text" name="sem_name" required />
          <label>Academic Year</label>
          <select name="year_id" required>
            <option value="">Select Academic Year</option>
            ${yearsCache.map(y => `<option value="${y.year_id}">${y.year_from} - ${y.year_to}</option>`).join('')}
          </select>
          <div class="modal-buttons">
            <button type="submit" class="btn orange">Save</button>
            <button type="button" class="btn cancel-btn">Cancel</button>
          </div>
          <div class="error-message"></div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    const form = modal.querySelector('#semesterForm');
    const errorDiv = modal.querySelector('.error-message');
    const cancelBtn = modal.querySelector('.cancel-btn');
    cancelBtn.addEventListener('click', () => document.body.removeChild(modal));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      errorDiv.textContent = '';
      const formData = new FormData(form);
      const payload = {
        sem_id: formData.get('sem_id').trim(),
        sem_name: formData.get('sem_name').trim(),
        year_id: formData.get('year_id')
      };
      try {
        const data = await fetchJson(`${apiBaseUrl}/addSemester.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (data.success) {
          document.body.removeChild(modal);
          await loadSemesters();
        } else {
          errorDiv.textContent = data.message || 'Failed to add semester.';
        }
      } catch (err) {
        errorDiv.textContent = 'Network error: ' + err.message;
      }
    });
  }

  function openDeleteConfirm(type, id) {
    const modal = document.createElement('div');
    modal.classList.add('modal-overlay');
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Confirm Deletion</h3>
        <p>Are you sure you want to delete this ${type}?</p>
        <div class="modal-buttons">
          <button id="confirmDeleteBtn" class="btn red">Yes</button>
          <button id="cancelDeleteBtn" class="btn">No</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#confirmDeleteBtn').addEventListener('click', async () => {
      await deleteEntity(type, id);
      document.body.removeChild(modal);
    });
    modal.querySelector('#cancelDeleteBtn').addEventListener('click', () => {
      document.body.removeChild(modal);
    });
  }

  async function deleteEntity(type, id) {
    let url = '';
    let body = {};
    if (type === 'year') {
      url = `${apiBaseUrl}/deleteYear.php`;
      body = { id };
    } else if (type === 'semester') {
      url = `${apiBaseUrl}/deleteSemester.php`;
      body = { id };
    } else {
      alert('Invalid delete type');
      return;
    }
    try {
      const data = await fetchJson(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (data.success) {
        await Promise.all([loadYears(), loadSemesters()]);
      } else {
        alert('Failed to delete: ' + (data.message || 'Unknown error'));
      }
    } catch (err) {
      alert('Network error while deleting: ' + err.message);
    }
  }
})();