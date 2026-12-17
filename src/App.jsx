import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [students, setStudents] = useState([]);
  const [newStudent, setNewStudent] = useState({
    name: "",
    email: "",
    course: "",
  });

  const [search, setSearch] = useState("");
  const [editStudent, setEditStudent] = useState(null);
  const [editedName, setEditedName] = useState("");

  useEffect(() => {
    fetch("https://studenthub-backend-306i.onrender.com/students")
      .then((response) => response.json())
      .then((data) => setStudents(data))
      .catch((error) => console.log(error));
  }, []);

  const addStudent = async () => {
    const name = newStudent.name.trim();
    const email = newStudent.email.trim();
    const course = newStudent.course.trim();

    if (!name || !email || !course) {
      alert("Please fill all fields!");
      return;
    }

    if (students.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      alert("Student already exists!");
      return;
    }

    try {
      const response = await fetch(
        "https://studenthub-backend-306i.onrender.com/students",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, course }),
        },
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setStudents((prev) => [...prev, { id: data.id, name, email, course }]);

      setNewStudent({ name: "", email: "", course: "" });
      alert("Student added successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  const updateStudent = async (student) => {
    const name = editedName.trim();

    if (!name) {
      alert("Name cannot be empty!");
      return;
    }

    if (
      students.some(
        (s) =>
          s.id !== student.id && s.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      alert("Student already exists!");
      return;
    }

    try {
      const response = await fetch(
        `https://studenthub-backend-306i.onrender.com/students/${student.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email: student.email,
            course: student.course,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setStudents((prev) =>
        prev.map((s) => (s.id === student.id ? { ...s, name } : s)),
      );

      setEditStudent(null);
      setEditedName("");
      alert("Student updated successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteStudent = async (student) => {
    if (!window.confirm(`Delete ${student.name}?`)) return;

    try {
      const response = await fetch(
        `https://studenthub-backend-306i.onrender.com/students/${student.id}`,
        { method: "DELETE" },
      );

      const data = await response.json();

      if (!response.ok) throw new Error(data.error);

      setStudents((prev) => prev.filter((s) => s.id !== student.id));

      alert("Student deleted successfully!");
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredStudents = students.filter((student) =>
    [student.name, student.email, student.course].some((value) =>
      value.toLowerCase().includes(search.toLowerCase()),
    ),
  );

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">S</span>
          <span>
            StudentHub<span className="brand-pro"> Pro</span>
          </span>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <nav>
          <a href="#dashboard" className="nav-item active">
            <span>▦</span> Dashboard
          </a>
          <a href="#students" className="nav-item">
            <span>♙</span> Students
          </a>
          <a href="#add-student" className="nav-item">
            <span>＋</span> Add Student
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <small>System Admin</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Pages / Dashboard</p>
            <h2>Overview</h2>
          </div>
          <span className="online-status">● System Online</span>
        </header>

        <section className="welcome-section" id="dashboard">
          <div>
            <p className="welcome-tag">STUDENT MANAGEMENT PORTAL</p>
            <h1>Welcome to StudentHub 👋</h1>
            <p>Manage your students and academic records in one place.</p>
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card purple-card">
            <span className="stat-icon">♙</span>
            <p>Total Students</p>
            <h2>{students.length}</h2>
            <small>Registered students</small>
          </div>

          <div className="stat-card blue-card">
            <span className="stat-icon">▤</span>
            <p>Courses</p>
            <h2>{new Set(students.map((s) => s.course)).size}</h2>
            <small>Unique courses</small>
          </div>

          <div className="stat-card green-card">
            <span className="stat-icon">✓</span>
            <p>Database Status</p>
            <h2>Connected</h2>
            <small>MySQL database</small>
          </div>
        </section>

        <section className="content-panel" id="add-student">
          <div className="section-heading">
            <div>
              <h2>Register New Student</h2>
              <p>Enter student information below.</p>
            </div>
            <span className="form-badge">NEW ENTRY</span>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label>Full Name</label>
              <input
                placeholder="Enter student name"
                value={newStudent.name}
                onChange={(e) =>
                  setNewStudent({ ...newStudent, name: e.target.value })
                }
              />
            </div>

            <div className="form-field">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter email address"
                value={newStudent.email}
                onChange={(e) =>
                  setNewStudent({ ...newStudent, email: e.target.value })
                }
              />
            </div>

            <div className="form-field">
              <label>Course</label>
              <input
                placeholder="Enter course"
                value={newStudent.course}
                onChange={(e) =>
                  setNewStudent({ ...newStudent, course: e.target.value })
                }
              />
            </div>

            <button className="primary-button" onClick={addStudent}>
              + Add Student
            </button>
          </div>
        </section>

        <section className="content-panel" id="students">
          <div className="section-heading records-heading">
            <div>
              <h2>Student Directory</h2>
              <p>View and manage registered student records.</p>
            </div>

            <span className="record-count">{students.length} Records</span>
          </div>

          <div className="search-box">
            <span>⌕</span>
            <input
              placeholder="Search name, email or course..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>STUDENT NAME</th>
                  <th>EMAIL ADDRESS</th>
                  <th>COURSE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>#{student.id}</td>

                    <td>
                      {editStudent?.id === student.id ? (
                        <input
                          className="edit-input"
                          value={editedName}
                          onChange={(e) => setEditedName(e.target.value)}
                        />
                      ) : (
                        <strong>{student.name}</strong>
                      )}
                    </td>

                    <td>{student.email}</td>
                    <td>
                      <span className="course-badge">{student.course}</span>
                    </td>

                    <td>
                      {editStudent?.id === student.id ? (
                        <>
                          <button
                            className="save-button"
                            onClick={() => updateStudent(student)}
                          >
                            Save
                          </button>
                          <button
                            className="cancel-button"
                            onClick={() => setEditStudent(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="edit-button"
                            onClick={() => {
                              setEditStudent(student);
                              setEditedName(student.name);
                            }}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => deleteStudent(student)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan="5" className="empty-message">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="footer">
          StudentHub Pro · Student Management System
        </footer>
      </main>
    </div>
  );
}

export default App;
