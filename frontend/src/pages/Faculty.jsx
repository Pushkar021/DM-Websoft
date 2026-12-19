import { useState, useEffect } from "react";
import axios from "axios";

export default function Faculty() {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [courseTitle, setCourseTitle] = useState("");
  const [courseDesc, setCourseDesc] = useState("");

  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [file, setFile] = useState(null);

  const [assignmentId, setAssignmentId] = useState("");

  const url = "http://localhost:5000/api";
  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const getCourses = async () => {
    const res = await axios.get(url + "/courses", { headers });
    setCourses(res.data);
  };

  const getAssignments = async () => {
    const res = await axios.get(url + "/assignments", { headers });
    setAssignments(res.data);
  };

  useEffect(() => {
    getCourses();
    getAssignments();
  }, []);

  const createCourse = async () => {
    try {
      await axios.post(
        url + "/courses",
        {
          title: courseTitle,
          description: courseDesc,
        },
        { headers },
      );

      alert("Course created");
      getCourses();
    } catch (err) {
      alert("Cannot create course");
    }
  };

  const createAssignment = async () => {
    try {
      const data = new FormData();

      data.append("courseId", courseId);
      data.append("title", title);
      data.append("description", description);
      data.append("deadline", new Date(deadline).toISOString());

      if (file) {
        data.append("file", file);
      }

      await axios.post(url + "/assignments", data, { headers });

      alert("Assignment created");
      getAssignments();
    } catch (err) {
      alert("Cannot create assignment");
    }
  };

  const getSubmissions = async (id) => {
    try {
      setAssignmentId(id);

      const res = await axios.get(url + "/assignments/" + id + "/submissions", {
        headers,
      });

      setSubmissions(res.data);
    } catch (err) {
      alert("Cannot get submissions");
    }
  };

  const updateStatus = async (submissionId, status) => {
    try {
      const feedback = prompt("Enter feedback");

      if (feedback === null) return;

      await axios.patch(
        url + "/assignments/" + assignmentId + "/status",
        {
          submissionId,
          status,
          facultyFeedback: feedback,
        },
        { headers },
      );

      getSubmissions(assignmentId);
    } catch (err) {
      alert("Update failed");
    }
  };

  const download = async (id) => {
    try {
      const res = await axios.get(url + "/submissions/" + id + "/file", {
        headers,
        responseType: "blob",
      });

      const link = document.createElement("a");
      link.href = URL.createObjectURL(res.data);
      link.download = "submission.pdf";
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      alert("Download failed");
    }
  };

  return (
    <div>
      <h1>Faculty Dashboard</h1>

      <h2>Create Course</h2>

      <input
        placeholder="Course title"
        onChange={(e) => setCourseTitle(e.target.value)}
      />

      <input
        placeholder="Description"
        onChange={(e) => setCourseDesc(e.target.value)}
      />

      <button onClick={createCourse}>Create Course</button>

      <hr />

      <h2>Create Assignment</h2>

      <select onChange={(e) => setCourseId(e.target.value)}>
        <option value="">Select Course</option>

        {courses.map((c) => (
          <option key={c._id} value={c._id}>
            {c.title}
          </option>
        ))}
      </select>

      <input
        placeholder="Assignment title"
        onChange={(e) => setTitle(e.target.value)}
      />

      <input
        placeholder="Description"
        onChange={(e) => setDescription(e.target.value)}
      />

      <input
        type="datetime-local"
        onChange={(e) => setDeadline(e.target.value)}
      />

      <input
        type="file"
        accept=".pdf"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <button onClick={createAssignment}>Create Assignment</button>

      <hr />

      <h2>My Assignments</h2>

      {assignments.map((a) => (
        <div key={a._id}>
          <h3>{a.title}</h3>
          <p>{a.description}</p>

          <button onClick={() => getSubmissions(a._id)}>
            View Submissions
          </button>
        </div>
      ))}

      <hr />

      <h2>Student Submissions</h2>

      {submissions.map((s) => (
        <div key={s._id}>
          <h3>{s.studentId.name}</h3>
          <p>Status: {s.status}</p>
          <p>Feedback: {s.facultyFeedback}</p>

          <button onClick={() => download(s._id)}>Download</button>

          <button onClick={() => updateStatus(s._id, "Checked")}>Check</button>

          <button onClick={() => updateStatus(s._id, "Rejected")}>
            Reject
          </button>
        </div>
      ))}
    </div>
  );
}
