import { Routes, Route } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Board from "./pages/Board.jsx";
import Login from "./components/auth/Login.jsx";
import Admin from "./pages/Admin.jsx";

const shellStyle = {
  display: "flex",
  flexDirection: "column",
  height: "100dvh",
  minHeight: 0,
  width: "100%",
  overflow: "hidden",
  boxSizing: "border-box",
};

const mainStyle = {
  flex: "1 1 auto",
  display: "flex",
  flexDirection: "column",
  minHeight: 0,
  width: "100%",
  overflow: "hidden",
  boxSizing: "border-box",
};

export default function App() {
  return (
    <div style={shellStyle}>
      <Header />
      <main style={mainStyle}>
        <Routes>
          <Route path="/" element={<Board />} />
          <Route path="/dev" element={<Login />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}