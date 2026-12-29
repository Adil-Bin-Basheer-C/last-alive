import { useEffect, useState, useRef } from "react";

function Timer({ timer, time_Left }) {
  const [timeLeft, setTimeLeft] = useState(20);
  const interval = useRef(null);

  useEffect(() => {
    setTimeLeft(time_Left);
  }, [time_Left]);
  useEffect(() => {
    if (!timer) {
      if (interval.current) {
        clearInterval(interval.current);
        interval.current = null;
        return;
      }
    }
    interval.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval.current);
          interval.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      clearInterval(interval.current);
      interval.current = null;
    };
  }, [timer]);

  return (
    <div style={styles.wrapper}>
      {timer && (
        <div style={styles.timerBadge}>
          <span style={styles.timeText}>{timeLeft}s</span>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: {
    position: "fixed",
    top: "16px",
    right: "16px",
    zIndex: 9999,
  },
  timerBadge: {
    backgroundColor: "#1e293b",
    color: "#f8fafc",
    padding: "8px 16px",
    borderRadius: "9999px",
    border: "1px solid #38bdf8",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    fontWeight: "bold",
    fontSize: "0.95rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  timeText: {
    color: "#38bdf8",
    letterSpacing: "0.5px",
  },
};

export default Timer;
