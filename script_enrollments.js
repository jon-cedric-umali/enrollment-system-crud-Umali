(() => {
    const BASE_API_PATH = '/enrollment-system-crud-Umali/api';

    const studentSelect = document.getElementById('studentSelect');
    const enrollmentTableBody = document.querySelector('#enrollmentTable tbody');
    const subjectsEnrolledTableBody = document.querySelector('#subjectsEnrolledTable tbody');

    const enrollModalStep1 = document.getElementById('enrollModalStep1');
    const enrollFormStep1 = document.getElementById('enrollFormStep1');
    const programSelect = document.getElementById('programSelect');
    const yearSelect = document.getElementById('yearSelect');
    const semesterSelect = document.getElementById('semesterSelect');
    const cancelStep1Btn = document.getElementById('cancelStep1');

    const enrollModalStep2 = document.getElementById('enrollModalStep2');
    const enrollFormStep2 = document.getElementById('enrollFormStep2');
    const subjectsCheckboxes = document.getElementById('subjectsCheckboxes');
    const backStep2Btn = document.getElementById('backStep2');

    const changeSubjectModal = document.getElementById('changeSubjectModal');
    const changeSubjectForm = document.getElementById('changeSubjectForm');
    const cancelChangeSubjectsBtn = document.getElementById('cancelChangeSubjects');

    let studentsMap = new Map();
    let enrollmentSubjects = [];

    let selectedStudentId = null;
    let selectedProgramId = null;
    let selectedYearId = null;
    let selectedSemesterId = null;

    function openEnrollModalStep1() {
        loadPrograms();   // Load programs dropdown
        loadYears();      // Load years dropdown
        semesterSelect.innerHTML = '<option value="">-- Select Semester --</option>';
        semesterSelect.disabled = true;
        enrollModalStep1.style.display = 'flex';
        enrollModalStep2.style.display = 'none';
    }

    // Load all students and populate dropdown + map
    async function loadStudents() {
        try {
            const res = await fetch(`${BASE_API_PATH}/students/getStudents.php`);
            const data = await res.json();
            if (data.success) {
                studentSelect.innerHTML = '<option value="">-- Select a Student --</option>';
                data.data.forEach(st => {
                    studentsMap.set(st.stud_id, st);
                    const option = document.createElement('option');
                    option.value = st.stud_id;
                    option.textContent = st.name;
                    studentSelect.appendChild(option);
                });
            } else {
                alert('Failed to load students');
            }
        } catch (err) {
            console.error('Error loading students:', err);
            alert('Error loading students');
        }
    }

    // Load programs dropdown
    async function loadPrograms() {
        try {
            const res = await fetch(`${BASE_API_PATH}/programs/getPrograms.php`);
            const data = await res.json();
            if (data.success) {
                programSelect.innerHTML = '<option value="">-- Select Program --</option>';
                data.data.forEach(prog => {
                    const option = document.createElement('option');
                    option.value = prog.program_id;
                    option.textContent = prog.program_name;
                    programSelect.appendChild(option);
                });
            } else {
                alert('Failed to load programs');
            }
        } catch (err) {
            console.error('Error loading programs:', err);
            alert('Error loading programs');
        }
    }

    // Load years dropdown
    async function loadYears() {
        try {
            const res = await fetch(`${BASE_API_PATH}/years_semesters/getYears.php`);
            const data = await res.json();
            if (data.success) {
                yearSelect.innerHTML = '<option value="">-- Select Year --</option>';
                data.data.forEach(year => {
                    const option = document.createElement('option');
                    option.value = year.year_id;
                    option.textContent = `${year.year_from} - ${year.year_to}`;
                    yearSelect.appendChild(option);
                });
            } else {
                alert('Failed to load years');
            }
        } catch (err) {
            console.error('Error loading years:', err);
            alert('Error loading years');
        }
    }

    // Load semesters dropdown
    async function loadSemesters(yearid) {
        if (!yearid) {
            semesterSelect.innerHTML = '<option value="">-- Select Semester --</option>';
            semesterSelect.disabled = true;
            return;
        }
        try {
            const res = await fetch(`${BASE_API_PATH}/years_semesters/getSemesters.php?year_id=${yearid}`);
            const data = await res.json();
            if (data.success) {
                semesterSelect.disabled = false;
                semesterSelect.innerHTML = '<option value="">-- Select Semester --</option>';
                data.data.forEach(sem => {
                    const option = document.createElement('option');
                    option.value = sem.sem_id;
                    option.textContent = sem.sem_name;
                    semesterSelect.appendChild(option);
                });
            } else {
                semesterSelect.innerHTML = '<option value="">No semesters</option>';
                semesterSelect.disabled = true;
            }
        } catch (err) {
            console.error('Error loading semesters:', err);
            alert('Error loading semesters');
            semesterSelect.disabled = true;
        }
    }

    async function updateEnrollmentTable() {
        if (!selectedStudentId) {
            enrollmentTableBody.innerHTML = '';
            subjectsEnrolledTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No student selected</td></tr>';
            programSelect.value = '';
            yearSelect.value = '';
            semesterSelect.value = '';
            selectedProgramId = null;
            selectedYearId = null;
            selectedSemesterId = null;
            programSelect.disabled = false;
            yearSelect.disabled = false;
            semesterSelect.disabled = false;
            return;
        }

        const student = studentsMap.get(parseInt(selectedStudentId));
        if (!student) {
            enrollmentTableBody.innerHTML = '';
            subjectsEnrolledTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Student not found</td></tr>';
            programSelect.value = '';
            yearSelect.value = '';
            semesterSelect.value = '';
            selectedProgramId = null;
            selectedYearId = null;
            selectedSemesterId = null;
            programSelect.disabled = false;
            yearSelect.disabled = false;
            semesterSelect.disabled = false;
            return;
        }

        selectedProgramId = student.program_id || '';
        selectedYearId = student.year_id || '';
        selectedSemesterId = '';

        enrollmentTableBody.innerHTML = `
    <tr>
      <td>${student.stud_id}</td>
      <td>${student.name}</td>
      <td>${student.program_name || 'No Program Yet'}</td>
      <td><button id="enrollBtn" class="btn">Enroll</button></td>
    </tr>
  `;

        programSelect.value = selectedProgramId;
        yearSelect.value = selectedYearId;
        semesterSelect.value = selectedSemesterId;

        // Disable program/year dropdowns only if both program and year exist (selected)
        const hasProgramAndYear = selectedProgramId !== '' && selectedYearId !== '';

        programSelect.disabled = hasProgramAndYear;
        yearSelect.disabled = hasProgramAndYear;
        // Semester dropdown is always enabled to allow subject selection
        semesterSelect.disabled = false;

        // Enroll button always enabled so user can change subjects
        const enrollBtn = document.getElementById('enrollBtn');
        enrollBtn.disabled = false;
        enrollBtn.onclick = openEnrollModalStep1;

        await displayEnrolledSubjects(selectedStudentId);
    }

    // Display enrolled subjects for student
    async function displayEnrolledSubjects(studid) {
        try {
            const res = await fetch(`${BASE_API_PATH}/enrollments/getEnrollments.php?studid=${studid}`);
            const data = await res.json();

            if (data.success && data.data.length > 0) {
                subjectsEnrolledTableBody.innerHTML = '';
                data.data.forEach(row => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
          <td>${row.subject_id}</td>
          <td contenteditable="true" class="editable-subject-name">${row.subject_name}</td>
          <td>${row.sem_name}</td>
          <td>${row.year_from} - ${row.year_to}</td>
          <td><button class="removeSubjectBtn" data-subject-id="${row.subject_id}">Remove</button></td>
        `;
                    // Add event listener to save edited subject name on blur
                    const editableCell = tr.querySelector('.editable-subject-name');
                    editableCell.addEventListener('blur', async () => {
                        const newName = editableCell.textContent.trim();
                        if (newName && newName !== row.subject_name) {
                            await updateSubjectName(row.subject_id, newName);
                        }
                    });

                    subjectsEnrolledTableBody.appendChild(tr);
                });
                bindRemoveSubjectButtons();
            } else {
                subjectsEnrolledTableBody.innerHTML =
                    '<tr><td colspan="5" style="text-align:center;">No enrolled subjects</td></tr>';
            }
        } catch (err) {
            console.error(err);
            alert('Error loading enrolled subjects');
        }
    }
    async function updateSubjectName(subjectId, newName) {
        try {
            const res = await fetch(`${BASE_API_PATH}/subjects/updateSubject.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subject_id: subjectId, subject_name: newName }),
            });
            const data = await res.json();
            if (data.success) {
                alert('Subject name updated successfully');
            } else {
                alert('Failed to update subject: ' + data.message);
            }
        } catch (err) {
            console.error(err);
            alert('Error updating subject');
        }
    }

    // Dropdown & modal event listeners
    studentSelect.addEventListener('change', async e => {
        selectedStudentId = e.target.value;
        await updateEnrollmentTable();
    });

    yearSelect.addEventListener('change', e => {
        loadSemesters(e.target.value);
    });

    enrollFormStep1.addEventListener('submit', async e => {
        e.preventDefault();

        selectedProgramId = programSelect.value;
        selectedYearId = yearSelect.value;
        selectedSemesterId = semesterSelect.value;

        if (!selectedProgramId || !selectedYearId || !selectedSemesterId) {
            alert('Please select program, year, and semester.');
            return;
        }
        await loadSubjectsForStep2(selectedSemesterId);
    });

    cancelStep1Btn.addEventListener('click', () => {
        enrollModalStep1.style.display = 'none';
    });

    async function loadSubjectsForStep2(semesterId) {
        try {
            const res = await fetch(`${BASE_API_PATH}/subjects/getSubjects.php`);
            const data = await res.json();
            if (data.success) {
                // Filter subjects for selected semester
                enrollmentSubjects = data.data.filter(subj => subj.sem_id === parseInt(semesterId));
                if (enrollmentSubjects.length === 0) {
                    subjectsCheckboxes.innerHTML = '<p>No subjects yet</p>';
                } else {
                    renderSubjectsCheckboxes();
                }
                enrollModalStep1.style.display = 'none';
                enrollModalStep2.style.display = 'flex';
            } else {
                alert('Failed to load subjects.');
            }
        } catch (err) {
            console.error(err);
            alert('Error loading subjects');
        }
    }

    function renderSubjectsCheckboxes() {
        subjectsCheckboxes.innerHTML = '';
        enrollmentSubjects.forEach(subject => {
            const div = document.createElement('div');
            div.innerHTML = `<input type="checkbox" name="subjects" value="${subject.subject_id}" id="subj_${subject.subject_id}" />
        <label for="subj_${subject.subject_id}">${subject.subject_name}</label>`;
            subjectsCheckboxes.appendChild(div);
        });
    }

    backStep2Btn.addEventListener('click', () => {
        enrollModalStep2.style.display = 'none';
        enrollModalStep1.style.display = 'flex';
    });

    enrollFormStep2.addEventListener('submit', async e => {
        e.preventDefault();

        const selectedSubjIds = Array.from(enrollFormStep2.querySelectorAll('input[name="subjects"]:checked')).map(cb => cb.value);

        if (selectedSubjIds.length === 0) {
            alert('Please select at least one subject.');
            return;
        }

        try {
            const res = await fetch(`${BASE_API_PATH}/enrollments/enrollStudent.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    studid: selectedStudentId,
                    programid: selectedProgramId,
                    subject_ids: selectedSubjIds
                })
            });
            const data = await res.json();
            if (data.success) {
                alert('Enrollment successful!');
                enrollModalStep2.style.display = 'none';
                // Reload all students to get updated program if changed
                await loadStudents();
                // Re-select the current student to update the enrollment table and enrolled subjects list
                selectedStudentId = studentSelect.value;
                await updateEnrollmentTable();
                await displayEnrolledSubjects(selectedStudentId);
            } else {
                alert('Enrollment failed: ' + data.message);
            }
        } catch (err) {
            console.error(err);
            alert('Error during enrollment');
        }
    });

    function bindRemoveSubjectButtons() {
        document.querySelectorAll('.removeSubjectBtn').forEach(button => {
            button.addEventListener('click', async (e) => {
                const subjectId = e.target.dataset.subjectId;
                if (confirm('Are you sure you want to remove this subject enrollment?')) {
                    try {
                        const res = await fetch(`${BASE_API_PATH}/enrollments/removeEnrollment.php`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ stud_id: selectedStudentId, subject_id: [subjectId] }), // wrap in array
                        });
                        const data = await res.json();
                        if (data.success) {
                            alert('Enrollment removed successfully');
                            await updateEnrollmentTable();
                        } else {
                            alert('Failed to remove enrollment: ' + data.message);
                        }
                    } catch (err) {
                        console.error('Error removing enrollment', err);
                        alert('Error removing enrollment');
                    }
                }
            });
        });
    }

    cancelChangeSubjectsBtn.addEventListener('click', () => {
        changeSubjectModal.style.display = 'none';
    });

    changeSubjectForm.addEventListener('submit', async e => {
        e.preventDefault();

        const selectedSubjIds = Array.from(changeSubjectForm.querySelectorAll('input[name="changeSubjects"]:checked')).map(cb => cb.value);

        if (selectedSubjIds.length === 0) {
            alert('Please select at least one subject.');
            return;
        }

        const semesterId = enrollmentSubjects.length > 0 ? enrollmentSubjects[0].sem_id : null;
        if (!semesterId) {
            alert('Semester information missing.');
            return;
        }

        try {
            const res = await fetch(`${BASE_API_PATH}/enrollments/updateEnrollment.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studid: selectedStudentId, semid: semesterId, subject_ids: selectedSubjIds })
            });
            const data = await res.json();
            if (data.success) {
                alert('Subjects updated successfully!');
                changeSubjectModal.style.display = 'none';
                await updateEnrollmentTable();
            } else {
                alert('Update failed: ' + data.message);
            }
        } catch (err) {
            console.error(err);
            alert('Error updating subjects');
        }
    });
    // Initialize by loading students
    loadStudents();
})();
