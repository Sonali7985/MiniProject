// frontend/src/pages/Interviews.jsx
import { useState } from "react";

export default function Interviews({ user }) {
  const [newTime, setNewTime] = useState("");
  const [slots, setSlots] = useState([
    { id: 1, company: "Google Campus Drive", time: "10:00 AM", bookedBy: "Rohan" },
    { id: 2, company: "Google Campus Drive", time: "10:20 AM", bookedBy: null },
    { id: 3, company: "Microsoft Internship", time: "11:00 AM", bookedBy: null },
    { id: 4, company: "Microsoft Internship", time: "11:20 AM", bookedBy: null },
  ]);

  const bookSlot = (id) => {
    setSlots(slots.map((s) => (s.id === id ? { ...s, bookedBy: user.name } : s)));
  };

  const addSlot = (e) => {
    e.preventDefault();
    if (!newTime.trim()) return;
    setSlots([...slots, { id: Date.now(), company: "New Placement Drive", time: newTime, bookedBy: null }]);
    setNewTime("");
  };

  return (
    <div>
      <h2>🎟️ Placement Interview Slot Scheduler</h2>

      {/* Admin Controls to Add Slots */}
      {user.role === "ADMIN" && (
        <form onSubmit={addSlot} style={{ display: "flex", gap: "10px", marginBottom: "20px", background: "#fef3c7", padding: "15px", borderRadius: "8px" }}>
          <input
            type="text"
            placeholder="Add new slot time (e.g., 02:00 PM)"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            style={{ flex: 1, padding: "8px" }}
          />
          <button type="submit" style={{ padding: "8px 16px", background: "#d97706", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
            + Create Interview Slot
          </button>
        </form>
      )}

      {/* Slot Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "15px", marginTop: "15px" }}>
        {slots.map((slot) => {
          const isMine = slot.bookedBy === user.name;
          const isTaken = slot.bookedBy && !isMine;

          return (
            <div key={slot.id} style={{
              background: isMine ? "#dbeafe" : isTaken ? "#e2e8f0" : "white",
              border: isMine ? "2px solid #2563eb" : "1px solid #cbd5e1",
              padding: "16px",
              borderRadius: "10px",
              textAlign: "center"
            }}>
              <small style={{ color: "#475569" }}>{slot.company}</small>
              <h3 style={{ margin: "8px 0" }}>⏰ {slot.time}</h3>

              {isMine ? (
                <span style={{ color: "#1d4ed8", fontWeight: "bold" }}>🎉 Your Slot!</span>
              ) : isTaken ? (
                <span style={{ color: "#64748b" }}>🔒 Taken ({slot.bookedBy})</span>
              ) : user.role === "STUDENT" ? (
                <button onClick={() => bookSlot(slot.id)} style={{ padding: "8px 14px", background: "#16a34a", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
                  Book Slot
                </button>
              ) : (
                <span style={{ color: "#16a34a" }}>🟢 Available</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}