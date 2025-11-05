
let students = JSON.parse(localStorage.getItem('students')) || [];
let currentPage = 1;
let itemsPerPage = 10;
let sortColumn = 'id';
let sortDirection = 'asc';
let searchQuery = '';
let statusFilter = '';

if (students.length === 0) {

    saveToLocalStorage();
}

function saveToLocalStorage() {
    localStorage.setItem('students', JSON.stringify(students));
}

function updateStats() {
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('activeStudents').textContent = students.filter(s => s.status === 'Active').length;
    document.getElementById('inactiveStudents').textContent = students.filter(s => s.status === 'Inactive').length;
}

function getFilteredStudents() {
    let filtered = students;

    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(s =>
            s.firstName.toLowerCase().includes(query) ||
            s.lastName.toLowerCase().includes(query) ||
            s.email.toLowerCase().includes(query) ||
            s.course.toLowerCase().includes(query)
        );
    }

    if (statusFilter) {
        filtered = filtered.filter(s => s.status === statusFilter);
    }

    return filtered;
}

function sortTable(column) {
    if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn = column;
        sortDirection = 'asc';
    }

    document.querySelectorAll('th').forEach(th => {
        th.classList.remove('sort-asc', 'sort-desc');
    });
    const th = event.target;
    th.classList.add(sortDirection === 'asc' ? 'sort-asc' : 'sort-desc');

    renderTable();
}

function renderTable() {
    const filtered = getFilteredStudents();

    filtered.sort((a, b) => {
        let aVal = a[sortColumn];
        let bVal = b[sortColumn];

        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }

        if (sortDirection === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });

    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedData = filtered.slice(start, end);

    const tbody = document.getElementById('studentTableBody');

    if (paginatedData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">No students found.</td></tr>';
    } else {
        tbody.innerHTML = paginatedData.map(student =>
            `<tr>
                        <td>${student.id}</td>
                        <td>${student.firstName} ${student.lastName}</td>
                        <td>${student.email}</td>
                        <td>${student.phone}</td>
                        <td>${student.course}</td>
                        <td><span class="badge ${student.status === 'Active' ? 'badge-success' : 'badge-danger'}">${student.status}</span></td>
                        <td>
                            <div class="actions">
                                <button class="btn btn-primary btn-sm" onclick="editStudent(${student.id})">Edit</button>
                                <button class="btn btn-danger btn-sm" onclick="deleteStudent(${student.id})">Delete</button>
                            </div>
                        </td>
                    </tr>`
        ).join('');
    }

    renderPagination(filtered.length);
    updateStats();
}

function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const container = document.getElementById('paginationContainer');

    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = `<button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>Previous</button>`;

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `<button class="${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">${i}</button>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += '<button disabled>...</button>';
        }
    }

    html +=
        `<button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>Next</button>`;
    container.innerHTML = html;
}

function changePage(page) {
    const totalPages = Math.ceil(getFilteredStudents().length / itemsPerPage);
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        renderTable();
    }
}

function changeItemsPerPage() {
    itemsPerPage = parseInt(document.getElementById('itemsPerPage').value);
    currentPage = 1;
    renderTable();
}

function searchStudents() {
    searchQuery = document.getElementById('searchInput').value;
    currentPage = 1;
    renderTable();
}

function filterByStatus() {
    statusFilter = document.getElementById('statusFilter').value;
    currentPage = 1;
    renderTable();
}

function openAddModal() {
    document.getElementById('modalTitle').textContent = 'Add New Student';
    document.getElementById('studentForm').reset();
    document.getElementById('studentId').value = '';
    document.getElementById('studentModal').classList.add('active');
}

function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;

    document.getElementById('modalTitle').textContent = 'Edit Student';
    document.getElementById('studentId').value = student.id;
    document.getElementById('firstName').value = student.firstName;
    document.getElementById('lastName').value = student.lastName;
    document.getElementById('email').value = student.email;
    document.getElementById('phone').value = student.phone;
    document.getElementById('course').value = student.course;
    document.getElementById('status').value = student.status;
    document.getElementById('address').value = student.address || '';

    document.getElementById('studentModal').classList.add('active');
}

function closeModal() {
    document.getElementById('studentModal').classList.remove('active');
}

function saveStudent(event) {
    event.preventDefault();

    const id = document.getElementById('studentId').value;
    const studentData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        course: document.getElementById('course').value,
        status: document.getElementById('status').value,
        address: document.getElementById('address').value
    };

    if (id) {
        const index = students.findIndex(s => s.id === parseInt(id));
        students[index] = { ...students[index], ...studentData };
        showAlert('Student updated successfully!', 'success');
    } else {
        const newId = students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
        students.push({ id: newId, ...studentData });
        showAlert('Student added successfully!', 'success');
    }

    saveToLocalStorage();
    closeModal();
    renderTable();
}

function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        students = students.filter(s => s.id !== id);
        saveToLocalStorage();
        showAlert('Student deleted successfully!', 'success');
        renderTable();
    }
}

function showAlert(message, type) {
    const container = document.getElementById('alertContainer');
    const alertClass = type === 'success' ? 'alert-success' : 'alert-error';
    container.innerHTML = `<div class="alert ${alertClass}">${message}</div>`;
    setTimeout(() => {
        container.innerHTML = '';
    }, 3000);
}

window.onclick = function (event) {
    const modal = document.getElementById('studentModal');
    if (event.target === modal) {
        closeModal();
    }
}

renderTable();

