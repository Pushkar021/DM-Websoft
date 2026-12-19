import { useState, useEffect } from "react";
import axios from "axios";

export default function Student() {
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);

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

  const getSubmissions = async () => {
    const res = await axios.get(url + "/submissions/my", { headers });
    setSubmissions(res.data);
  };

  useEffect(() => {
    getCourses();
    getAssignments();
    getSubmissions();
  }, []);

  const enroll = async (id) => {
    try {
      await axios.post(url + "/courses/" + id + "/enroll", {}, { headers });

      alert("Enrolled successfully");
      getCourses();
      getAssignments();
    } catch (err) {
      alert("Enrollment failed");
    }
  };

  const submitAssignment = async (e, id) => {
    e.preventDefault();

    try {
      const data = new FormData(e.target);

      data.append("assignmentId", id);

      await axios.post(url + "/submissions", data, { headers });

      alert("Assignment submitted");
      getSubmissions();
    } catch (err) {
      alert(err.response?.data?.message || "Submission failed");
    }
  };

  const download = async (id) => {
    try {
      const res = await axios.get(url + "/assignments/" + id + "/file", {
        headers,
        responseType: "blob",
      });

      const link = document.createElement("a");
      link.href = URL.createObjectURL(res.data);
      link.download = "assignment.pdf";
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      alert("Download failed");
    }
  };

  return (
    <div>
      <h1>Student Dashboard</h1>

      <h2>Available Courses</h2>

      {courses.map((c) => (
        <div key={c._id}>
          <h3>{c.title}</h3>
          <p>{c.description}</p>

          <button onClick={() => enroll(c._id)}>Enroll</button>
        </div>
      ))}

      <hr />

      <h2>My Assignments</h2>

      {assignments.map((a) => {
        const sub = submissions.find((s) => s.assignmentId === a._id);

        return (
          <div key={a._id}>
            <h3>{a.title}</h3>

            <p>{a.description}</p>

            <p>Deadline: {new Date(a.deadline).toLocaleString()}</p>

            <p>Status: {sub ? sub.status : "Pending"}</p>

            {a.attachmentUrl && (
              <button onClick={() => download(a._id)}>
                Download Assignment
              </button>
            )}

            {!sub && (
              <form onSubmit={(e) => submitAssignment(e, a._id)}>
                <input type="file" name="file" accept=".pdf" required />

                <button type="submit">Submit</button>
              </form>
            )}

            {sub && <p>Feedback: {sub.facultyFeedback}</p>}
          </div>
        );
      })}
    </div>
  );
}
