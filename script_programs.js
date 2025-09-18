(() => {
  const apiProgramsBaseUrl = 'api/programs';
  let programsTableBody;
  let addProgramBtn;

  document.addEventListener('DOMContentLoaded', () => {
    programsTableBody = document.querySelector('#programsTable tbody');
    addProgramBtn = document.getElementById('addProgramBtn');

    if (!programsTableBody || !addProgramBtn) {
      console.warn('Programs: required DOM elements not found.');
      return;
    }

    loadPrograms();
    setupListeners();
    setupInlineEditing();
  });

  function setupListeners() {
    addProgramBtn.addEventListener('click', () => {
      openAddProgramModal();
    });

    programsTableBody.addEventListener('click', async (e) => {
      const target = e.target;
      if (target.classList.contains('delete-btn')) {
        const programId = target.closest('tr').dataset.id;
        openDeleteConfirm(programId);
      }
    });
  }

  async function loadPrograms() {
    try {
      const res = await fetch(`${apiProgramsBaseUrl}/getPrograms.php`);
      const data = await res.json();
      if (data.success) {
        renderProgramsTable(data.data);
      } else {
        programsTableBody.innerHTML = `<tr><td colspan="4">Failed to load programs</td></tr>`;
      }
    } catch (error) {
      console.error('Error loading programs:', error);
      programsTableBody.innerHTML = `<tr><td colspan="4">Error loading programs</td></tr>`;
    }
  }

  function renderProgramsTable(programs) {
    programsTableBody.innerHTML = '';
    programs.forEach(program => {
      const tr = document.createElement('tr');
      tr.dataset.id = program.program_id;
      tr.innerHTML = `
        <td>${program.program_id}</td>
        <td contenteditable="true" data-field="program_name">${program.program_name}</td>
        <td>${program.institute_name || ''}</td>
        <td><button class="action-btn delete-btn">Delete</button></td>
      `;
      programsTableBody.appendChild(tr);
    });
  }

  function setupInlineEditing() {
    let originalContent = '';
    programsTableBody.addEventListener('focus', (e) => {
      if (e.target.hasAttribute('contenteditable')) {
        originalContent = e.target.textContent.trim();
      }
    }, true);

    programsTableBody.addEventListener('blur', async (e) => {
      const target = e.target;
      if (target.hasAttribute('contenteditable')) {
        const newValue = target.textContent.trim();
        if (newValue === originalContent) return;

        const field = target.dataset.field;
        if (field !== 'program_name') return;

        const programId = target.closest('tr').dataset.id;
        if (programId) {
          const payload = { program_id: programId, program_name: newValue };
          try {
            const res = await fetch(`${apiProgramsBaseUrl}/updateProgram.php`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!data.success) {
              alert('Failed to update program: ' + (data.message || 'Unknown error'));
              loadPrograms();
            }
          } catch (error) {
            alert('Network error while updating program: ' + error.message);
            loadPrograms();
          }
        }
      }
    }, true);

    programsTableBody.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target.hasAttribute('contenteditable')) {
        e.preventDefault();
        e.target.blur();
      }
    });
  }

  /*=====ADD PROGRAM=====*/
  async function openAddProgramModal() {
    const modal = document.createElement('div');
    modal.classList.add('modal-overlay');
    const modalContent = document.createElement('div');
    modalContent.classList.add('modal-content');
    modalContent.innerHTML = `
      <h2>Add Program</h2>
      <form id="programForm">
        <label>Program ID</label>
        <input type="text" name="program_id" required />
        <label>Program Name</label>
        <input type="text" name="program_name" required />
        <label>Institute</label>
        <select name="institute_id" id="instituteDropdown" required>
          <option value="">Loading institutes...</option>
        </select>
        <div class="modal-buttons">
          <button type="submit" class="btn orange">Save</button>
          <button type="button" class="btn cancel-btn">Cancel</button>
        </div>
        <div class="error-message"></div>
      </form>
    `;
    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    // Load institutes into dropdown
    loadInstitutes();

    modalContent.querySelector('#programForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const payload = {
        program_id: formData.get('program_id').trim(),
        program_name: formData.get('program_name').trim(),
        ins_id: formData.get('institute_id'),
      };
      try {
        const res = await fetch(`${apiProgramsBaseUrl}/addProgram.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.success) {
          closeModal();
          loadPrograms();
        } else {
          showError(data.message || 'Error saving program.');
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

    async function loadInstitutes() {
      const dropdown = modalContent.querySelector('#instituteDropdown');
      try {
        const response = await fetch('api/institute/getInstitutes.php');
        const result = await response.json();
        if (result.success) {
          dropdown.innerHTML = '<option value="">Select institute</option>';
          result.data.forEach(inst => {
            const option = document.createElement('option');
            option.value = inst.ins_id;
            option.textContent = inst.ins_name;
            dropdown.appendChild(option);
          });
        } else {
          dropdown.innerHTML = '<option value="">Failed to load institutes</option>';
        }
      } catch {
        dropdown.innerHTML = '<option value="">Error loading institutes</option>';
      }
    }
  }

  /*=====DELETE PROGRAM=====*/
  async function deleteProgram(id) {
    try {
      const res = await fetch(`${apiProgramsBaseUrl}/deleteProgram.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        loadPrograms();
      } else {
        alert('Failed to delete program: ' + (data.message || 'Unknown error'));
      }
    } catch (error) {
      alert('Network error while deleting program: ' + error.message);
    }
  }

  function openDeleteConfirm(programId) {
    const modal = document.createElement('div');
    modal.classList.add('modal-overlay');
    const modalContent = document.createElement('div');
    modalContent.classList.add('modal-content');
    modalContent.innerHTML = `
      <h3>Confirm Deletion</h3>
      <p>Are you sure you want to delete this program?</p>
      <div class="modal-buttons">
        <button id="confirmDeleteBtn" class="btn red">Yes</button>
        <button id="cancelDeleteBtn" class="btn">No</button>
      </div>
    `;
    modal.appendChild(modalContent);
    document.body.appendChild(modal);

    modalContent.querySelector('#confirmDeleteBtn').addEventListener('click', async () => {
      await deleteProgram(programId);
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