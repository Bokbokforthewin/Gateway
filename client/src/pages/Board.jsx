import { useEffect, useState } from "react";
import api from "../api/client.js";
import Name from "../components/Name.jsx";
import Directory from "../components/Directory.jsx";

const sectionStyle = {
  flex: "1 1 auto",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  width: "100%",
  height: "100%",
  minHeight: 0,
  paddingTop: "16px",
  overflow: "hidden",
  boxSizing: "border-box",
};

export default function Board() {
  const [systems, setSystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    api
      .get("/systems")
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res.data) ? res.data : res.data?.data ?? [];
        setSystems(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message || "Unable to load gateway systems."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section style={sectionStyle}>
      <Name />
      <Directory systems={systems} loading={loading} error={error} />
    </section>
  );
}