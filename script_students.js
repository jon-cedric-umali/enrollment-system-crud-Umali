(() => {
  const apiBaseUrl = 'api/students';
  let studentsTableBody;
  let addStudentBtn;

  document.addEventListener('DOMContentLoaded', () => {
    studentsTableBody = document.querySelector('#studentsTable tbody');
    addStudentBtn = document.getElementById('addStudentBtn');

    if (!studentsTableBody || !addStudentBtn) {
      console.warn('Students: required DOM elements not found.');
      return;
    }

    loadStudents();
    setupListeners();
    setupInlineEditing();
  });

  function setupListeners() {
    addStudentBtn.addEventListener('click', () => {
      openAddStudentModal();
    });

    studentsTableBody.addEventListener('click', async (e) => {
      const target = e.target;
      if (target.classList.contains('edit-btn')) {
        const studentId = target.closest('tr').dataset.id;
        const student = await getStudentById(studentId);
        openEditStudentModal(student);
      } else if (target.classList.contains('delete-btn')) {
        const studentId = target.closest('tr').dataset.id;
        openDeleteConfirm(studentId);
      }
    });
  }

  async function loadStudents() {
    try {
      const res = await fetch(`${apiBaseUrl}/getStudents.php`);
      const data = await res.json();

      if (data.success) {
        renderStudentsTable(data.data);
      } else {
        studentsTableBody.innerHTML = `<tr><td colspan="4">Failed to load students</td></tr>`;
      }
    } catch (error) {
      console.error('Error loading students:', error);
      studentsTableBody.innerHTML = `<tr><td colspan="4">Error loading students</td></tr>`;
    }
  }

  function renderStudentsTable(students) {
    studentsTableBody.innerHTML = '';
    students.forEach(student => {
      const tr = document.createElement('tr');
      tr.dataset.id = student.stud_id;
      tr.innerHTML = `
        <td>${student.stud_id}</td>
        <td contenteditable="true" data-field="name">${student.name}</td>
        <td contenteditable="true" data-field="allowance">${student.allowance}</td>
        <td>
          <button class="action-btn delete-btn">Delete</button>
        </td>
      `;
      studentsTableBody.appendChild(tr);
    });
  }

  function setupInlineEditing() {
    let originalContent = '';

    studentsTableBody.addEventListener('focus', (e) => {
      if (e.target.hasAttribute('contenteditable')) {
        originalContent = e.target.textContent.trim();
      }
    }, true);

    studentsTableBody.addEventListener('blur', async (e) => {
      const target = e.target;
      if (target.hasAttribute('contenteditable')) {
        let newValue = target.textContent.trim();
        if (newValue === originalContent) {
          return;
        }

        const field = target.dataset.field;
        if (field === 'allowance') {
          let num = parseFloat(newValue);
          if (isNaN(num) || num < 0) {
            alert('Invalid allowance value. Please enter a non-negative number.');
            target.textContent = originalContent;
            target.focus();
            return;
          }
          newValue = num.toFixed(2);
          target.textContent = newValue;
        }

        const studId = target.closest('tr').dataset.id;
        if (studId) {
          const payload = { stud_id: studId };
          payload[field] = field === 'allowance' ? parseFloat(newValue) : newValue;

          try {
            const res = await fetch(`${apiBaseUrl}/updateStudent.php`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!data.success) {
              alert('Failed to update student: ' + (data.message || 'Unknown error'));
              loadStudents();
            }
          } catch (error) {
            alert('Network error while updating student: ' + error.message);
            loadStudents();
          }
        }
      }
    }, true);

    studentsTableBody.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.hasAttribute('contenteditable')) {
        e.preventDefault();
        e.target.blur();
      }
    });
  }

  async function updateStudentRow(studId) {
    const row = [...studentsTableBody.querySelectorAll('tr')].find(tr => tr.dataset.id === studId);
    if (!row) return;

    const payload = {};
    row.querySelectorAll('td[contenteditable]').forEach(cell => {
      const key = cell.dataset.field;
      let val = cell.textContent.trim();
      if (key === 'allowance') {
        val = Number(val);
      }
      payload[key] = val;
    });

    try {
      const res = await fetch(`${apiBaseUrl}/updateStudent.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data.success) {
        alert('Failed to update student: ' + (data.message || 'Unknown error'));
        loadStudents();
      }
    } catch (error) {
      alert('Network error while updating student: ' + error.message);
    }
  }

  /*=====ADD STUDENTS=====*/
  function openAddStudentModal() {
    const modal = document.createElement('div');
    modal.classList.add('modal-overlay');

    const modalContent = document.createElement('div');
    modalContent.classList.add('modal-content');

    modalContent.innerHTML = `
      <h2>Add Student</h2>
      <form id="studentForm">
        <label>Student ID</label>
        <input type="text" name="stud_id" required />
        <label>Name</label>
        <input type="text" name="name" required />
        <label>Allowance</label>
        <input type="number" name="allowance" value="0" min="0" required />
        <div class="modal-buttons">
          <button type="submit" class="btn orange">Save</button>
          <button type="button" class="btn cancel-btn">Cancel</button>
        </div>
        <div class="error-message"></div>
      </form>
    `;

    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    modalContent.querySelector('#studentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const payload = {
        stud_id: formData.get('stud_id').trim(),
        name: formData.get('name').trim(),
        allowance: Number(formData.get('allowance')),
      };

      try {
        const res = await fetch(`api/students/addStudent.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (data.success) {
          closeModal();
          loadStudents();
        } else {
          showError(data.message || 'Error saving student.');
        }
      } catch (error) {
        showError('Network error.');
      }
    });

    modalContent.querySelector('.cancel-btn').addEventListener('click', closeModal);

    function showError(msg) {
      modalContent.querySelector('.error-message').textContent = msg;
    }

    function closeModal() {
      document.body.removeChild(modal);
    }
  }

  async function deleteStudent(id) {
    try {
      const res = await fetch(`${apiBaseUrl}/deleteStudent.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        loadStudents();
      } else {
        alert('Failed to delete student: ' + (data.message || 'Unknown error'));
      }
    } catch (error) {
      alert('Network error while deleting student: ' + error.message);
    }
  }

  /*=====DELETE STUDENTS=====*/
  function openDeleteConfirm(studentId) {
    const modal = document.createElement('div');
    modal.classList.add('modal-overlay');

    const modalContent = document.createElement('div');
    modalContent.classList.add('modal-content');

    modalContent.innerHTML = `
      <h3>Confirm Deletion</h3>
      <p>Are you sure you want to delete this student?</p>
      <div class="modal-buttons">
        <button id="confirmDeleteBtn" class="btn red">Yes</button>
        <button id="cancelDeleteBtn" class="btn">No</button>
      </div>
    `;

    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    modalContent.querySelector('#confirmDeleteBtn').addEventListener('click', async () => {
      await deleteStudent(studentId);
      closeModal(modal);
    });

    modalContent.querySelector('#cancelDeleteBtn').addEventListener('click', () => {
      closeModal(modal);
    });

    function closeModal(modalEl) {
      document.body.removeChild(modalEl);
    }
  }
})();