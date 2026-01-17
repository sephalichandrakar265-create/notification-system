import { useEffect, useState } from "react";

export default function App() {
  const USER = "U123";
  const [list, setList] = useState([]);

  const load = () => {
    fetch(`http://localhost:3000/notifications/user/${USER}`)
      .then(r => r.json())
      .then(setList);
  };

  useEffect(load, []);

  const markRead = id => {
    fetch(`http://localhost:3000/notifications/${id}/read`, {
      method: "PATCH"
    }).then(load);
  };

  const sendTest = () => {
    fetch("http://localhost:3000/notifications/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: USER,
        type: "JOB_MATCH",
        priority: "high",
        data: {
          job_id: "J456",
          job_title: "Senior Backend Developer",
          company: "TechCorp",
          match_score: 92
        }
      })
    }).then(load);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>My Notifications</h2>
      <button onClick={sendTest}>Send Test Notification</button>

      {list.map(n => (
        <div
          key={n.id}
          style={{
            border: "1px solid #ccc",
            margin: 8,
            padding: 8,
            background: n.read ? "#eee" : "#fff"
          }}
        >
          <b>{n.title}</b>
          <p>{n.message}</p>
          {!n.read && (
            <button onClick={() => markRead(n.id)}>Mark Read</button>
          )}
        </div>
      ))}
    </div>
  );
}
