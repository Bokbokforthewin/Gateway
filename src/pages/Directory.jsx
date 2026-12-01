import { useState } from "react";
import { systems } from "../data/systems.js";
import "./Directory.css";
import SystemCard from "../components/SystemCard.jsx";
import IctSystemsModal from "./IctSystemsModal.jsx";

export default function Directory() {
  const [ictModalOpen, setIctModalOpen] = useState(false);

  // Extract the first system to render before the intranet card
  const firstSystem = systems[0];
  const remainingSystems = systems.slice(1);

  return (
    <section className="directory">
      <div className="directory__head">
        <p className="directory__desc">ONE ACCESS</p>
        <h1 className="directory__title">GATEWAY</h1>
      </div>

      <div className="directory__grid-wrap">
        <div className="directory__grid">
          {/* 1. First system card from array */}
          {firstSystem && (
            <SystemCard
              key={firstSystem.acronym}
              system={firstSystem}
            />
          )}

          {/* 2. DOH NIR CHD Intranet card placed second */}
          <SystemCard
            system={{
              name: "DOH NIR CHD Intranet",
              description: "Inhouse Systems of the DOH NIR CHD.",
              category: "IT Services",
              icon: "MonitorCog",
            }}
            actionLabel="View Systems"
            onClick={() => setIctModalOpen(true)}
          />

          {/* 3. The rest of the systems from the array */}
          {remainingSystems.map((system) => (
            <SystemCard
              key={system.acronym}
              system={system}
            />
          ))}
        </div>
      </div>

      <IctSystemsModal
        open={ictModalOpen}
        onClose={() => setIctModalOpen(false)}
      />
    </section>
  );
}