import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Faculty from "./pages/Faculty";
import Student from "./pages/Student";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/faculty" element={<Faculty />} />
                <Route path="/student" element={<Student />} />
            </Routes>
        </BrowserRouter>
    );
}