"use client";

import { useEffect, useRef, useState } from "react";

const MESSAGES = [
  "สวัสดีครับ 👋",
  "ยินดีต้อนรับสู่ Digital Name Card 😊",
  "กด Save Contact เพื่อบันทึกข้อมูลได้เลยครับ 📇",
  "ไปดู QR Code กันไหมครับ? 📱",
  "ลากผมไปวางตรงไหนก็ได้ครับ 🤖",
];

export default function AiMascot() {
  const [message, setMessage] = useState(MESSAGES[0]);
  const [bubble, setBubble] = useState(true);
  const [moving, setMoving] = useState(true);
  const wrapRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (dragging.current) return;
      setMessage(MESSAGES[Math.floor(Math.random() * MESSAGES.length)]);
      setBubble(true);
      window.setTimeout(() => setBubble(false), 3000);
    }, 9000);
    return () => window.clearInterval(timer);
  }, []);

  function say(text: string) {
    setMessage(text);
    setBubble(true);
    window.setTimeout(() => setBubble(false), 3200);
  }

  function goToQr() {
    say("กำลังพาไปที่ QR Generator ครับ 📱");
    const qrButton = Array.from(document.querySelectorAll("button")).find((el) =>
      el.textContent?.includes("QR Generator")
    ) as HTMLButtonElement | undefined;
    qrButton?.click();
    window.setTimeout(() => {
      document.querySelector(".qr-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
  }

  function startDrag(clientX: number, clientY: number) {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragging.current = true;
    setMoving(false);
    offset.current = { x: clientX - rect.left, y: clientY - rect.top };
  }

  function moveDrag(clientX: number, clientY: number) {
    const el = wrapRef.current;
    if (!el || !dragging.current) return;
    const x = Math.max(8, Math.min(window.innerWidth - el.offsetWidth - 8, clientX - offset.current.x));
    const y = Math.max(8, Math.min(window.innerHeight - el.offsetHeight - 8, clientY - offset.current.y));
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.right = "auto";
    el.style.bottom = "auto";
  }

  function endDrag() {
    if (!dragging.current) return;
    dragging.current = false;
    window.setTimeout(() => setMoving(true), 3500);
    say("วางตรงนี้ได้เลยครับ ✨");
  }

  return (
    <div
      ref={wrapRef}
      className={`ai-mascot-wrap ${moving ? "is-roaming" : ""}`}
      onMouseMove={(e) => moveDrag(e.clientX, e.clientY)}
      onMouseUp={endDrag}
      onMouseLeave={endDrag}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) moveDrag(t.clientX, t.clientY);
      }}
      onTouchEnd={endDrag}
    >
      <div className={`ai-mascot-bubble ${bubble ? "show" : ""}`}>{message}</div>
      <button
        className="ai-mascot-button"
        aria-label="AI Mascot assistant"
        onClick={() => say(MESSAGES[Math.floor(Math.random() * MESSAGES.length)])}
        onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) startDrag(t.clientX, t.clientY);
        }}
      >
        <img src="/assets/mascot.png" alt="NOAH Digital AI Mascot" draggable={false} />
      </button>
      <div className="ai-mascot-menu">
        <button onClick={() => say("ยินดีที่ได้รู้จักครับ 😊")}>💬</button>
        <button onClick={goToQr}>▦</button>
        <button onClick={() => setMoving((v) => !v)}>{moving ? "⏸" : "▶"}</button>
      </div>
    </div>
  );
}
