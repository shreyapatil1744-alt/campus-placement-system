
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const result = await apiRequest("/notifications");
      setItems(result.data || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async id => {
    try {
      await apiRequest(`/notifications/${id}/read`, {
        method: "PATCH"
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <h1>Notifications</h1>
      {error && <p className="error">{error}</p>}

      {items.map(item => (
        <div className="notification-card" key={item.id}>
          <p>{item.message}</p>
          <small>{item.created_at}</small>
          {item.is_read ? (
            <span className="read-label">Read</span>
          ) : (
            <button onClick={() => markRead(item.id)}>Mark as Read</button>
          )}
        </div>
      ))}
    </main>
  );
}
