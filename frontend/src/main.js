import './style.css'

const API_URL = 'http://localhost:8080/students';

// Elements
const studentTableBody = document.getElementById('studentTableBody');
const studentForm = document.getElementById('studentForm');
const studentModal = document.getElementById('studentModal');
const addStudentBtn = document.getElementById('addStudentBtn');
const closeModalBtn = document.querySelector('.close');
const cancelModalBtn = document.querySelector('.cancel-btn');
const modalTitle = document.getElementById('modalTitle');
const totalStudentsCount = document.getElementById('totalStudentsCount');
const activeCoursesCount = document.getElementById('activeCoursesCount');
const searchInput = document.getElementById('searchInput');
const loading = document.getElementById('loading');
const noData = document.getElementById('noData');
const toast = document.getElementById('toast');

let allStudents = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchStudents();
});

// Fetch all students
async function fetchStudents() {
    showLoading(true);
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch students');
        allStudents = await response.json();
        renderStudents(allStudents);
        updateStats(allStudents);
    } catch (error) {
        console.error('Error:', error);
        showToast('Error loading students', 'danger');
    } finally {
        showLoading(false);
    }
}

// Render student table
function renderStudents(students) {
    studentTableBody.innerHTML = '';
    
    if (students.length === 0) {
        noData.style.display = 'block';
        return;
    }
    
    noData.style.display = 'none';
    
    students.forEach(student => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${student.id}</td>
            <td class="fw-bold">${student.name}</td>
            <td>${student.email}</td>
            <td><span class="badge">${student.course}</span></td>
            <td>
                <div class="action-btns">
                    <button class="edit-btn" onclick="openEditModal(${student.id})">Edit</button>
                    <button class="btn btn-danger" onclick="deleteStudent(${student.id})">Delete</button>
                </div>
            </td>
        `;
        studentTableBody.appendChild(tr);
    });
}

// Update stats cards
function updateStats(students) {
    totalStudentsCount.textContent = students.length;
    const courses = new Set(students.map(s => s.course.toLowerCase().trim()));
    activeCoursesCount.textContent = courses.size;
}

// Search functionality
searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = allStudents.filter(s => 
        s.name.toLowerCase().includes(term) || 
        s.email.toLowerCase().includes(term) || 
        s.course.toLowerCase().includes(term)
    );
    renderStudents(filtered);
});

// Create or Update student
studentForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('studentId').value;
    const studentData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        course: document.getElementById('course').value
    };

    try {
        let response;
        if (id) {
            // Update
            response = await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
            if (response.ok) showToast('Student updated successfully', 'success');
        } else {
            // Create
            response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
            if (response.ok) showToast('Student added successfully', 'success');
        }

        if (response.ok) {
            closeModal();
            fetchStudents();
            studentForm.reset();
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Operation failed', 'danger');
    }
});

// Delete student
window.deleteStudent = async (id) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        if (response.ok) {
            showToast('Student deleted', 'success');
            fetchStudents();
        }
    } catch (error) {
        console.error('Error:', error);
        showToast('Delete failed', 'danger');
    }
};

// Open Edit Modal
window.openEditModal = (id) => {
    const student = allStudents.find(s => s.id === id);
    if (!student) return;

    modalTitle.textContent = 'Edit Student Details';
    document.getElementById('studentId').value = student.id;
    document.getElementById('name').value = student.name;
    document.getElementById('email').value = student.email;
    document.getElementById('course').value = student.course;
    
    studentModal.style.display = 'flex';
};

// Modal helpers
addStudentBtn.onclick = () => {
    modalTitle.textContent = 'Add New Student';
    studentForm.reset();
    document.getElementById('studentId').value = '';
    studentModal.style.display = 'flex';
};

const closeModal = () => { studentModal.style.display = 'none'; };
closeModalBtn.onclick = closeModal;
cancelModalBtn.onclick = closeModal;
window.onclick = (e) => { if (e.target == studentModal) closeModal(); };

// UI Helpers
function showLoading(show) {
    loading.style.display = show ? 'block' : 'none';
}

function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}
