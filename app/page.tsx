"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";

type CardData = {
  nameTh: string;
  nameEn: string;
  titleTh: string;
  titleEn: string;
  company: string;
  bio: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  line: string;
  tiktok: string;
  youtube: string;
  youtube2: string;
  facebook: string;
  facebookPage: string;
  instagram: string;
  whatsapp: string;
  linkedin: string;
  photo: string;
};

type QrType = "url" | "text" | "wifi" | "email" | "phone" | "sms" | "vcard";
type QrError = "L" | "M" | "Q" | "H";
type QrSize = 512 | 1024 | 2048;

type SavedQr = {
  id: string;
  name: string;
  type: QrType;
  value: string;
  fg: string;
  bg: string;
  error?: QrError;
  size?: QrSize;
};

const DEFAULT_CARD: CardData = {
  nameTh: "แหลม บุญวรรณ",
  nameEn: "LAEM BUNWAN",
  titleTh: "ล่ามภาษาจีน",
  titleEn: "CHINESE INTERPRETER",
  company: "NOAH DIGITAL",
  bio: "Digital Name Card • One tap, always connected.",
  phone: "+66 90 908 0043",
  email: "noah080391@gmail.com",
  website: "https://www.ideal1world.com/",
  address: "Bangkok, Thailand",
  line: "new198577",
  tiktok: "https://www.tiktok.com/@1noah.33",
  youtube: "https://www.youtube.com/channel/UCIi4JlpOnZ_qJS88c2dfdew",
  youtube2: "https://www.youtube.com/@%E0%B9%82%E0%B8%99%E0%B8%AD%E0%B8%B2%E0%B8%AB%E0%B9%8C%E0%B9%82%E0%B8%99%E0%B8%AD%E0%B8%B2%E0%B8%AB%E0%B9%8C-%E0%B8%922%E0%B8%A9",
  facebook: "https://www.facebook.com/ajong.n.jong/",
  facebookPage: "https://www.facebook.com/newwinebangkok/?locale=th_TH",
  instagram: "https://www.instagram.com/onaah818/",
  whatsapp: "",
  linkedin: "",
  photo: "/noah-profile.jpg",
};

const STORAGE_CARD = "noah-digital-card";
const STORAGE_QR = "noah-saved-qrs";

function safeLoad<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function escVCard(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function toVCard(card: CardData) {
  const phone = card.phone.replace(/\s+/g, "");
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escVCard(card.nameTh || card.nameEn)}`,
    `N:${escVCard(card.nameTh)};;;;`,
    `TITLE:${escVCard(card.titleTh || card.titleEn)}`,
    card.company ? `ORG:${escVCard(card.company)}` : "",
    phone ? `TEL;TYPE=CELL:${phone}` : "",
    card.email ? `EMAIL:${card.email}` : "",
    card.website ? `URL:${card.website}` : "",
    card.address ? `ADR;TYPE=WORK:;;${escVCard(card.address)};;;;` : "",
    card.line ? `NOTE:LINE ID ${escVCard(card.line)}` : "",
    "END:VCARD",
  ].filter(Boolean).join("\n");
}

function downloadBlob(content: string | Blob, filename: string, type?: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [tab, setTab] = useState<"card" | "qr" | "saved">("card");
  const [card, setCard] = useState<CardData>(DEFAULT_CARD);
  const [theme, setTheme] = useState<"premium" | "light" | "executive">("premium");
  const [qrType, setQrType] = useState<QrType>("url");
  const [qrValue, setQrValue] = useState("https://www.ideal1world.com/");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiEnc, setWifiEnc] = useState("WPA");
  const [smsMessage, setSmsMessage] = useState("");
  const [fg, setFg] = useState("#10163b");
  const [bg, setBg] = useState("#ffffff");
  const [qrError, setQrError] = useState<QrError>("H");
  const [qrSize, setQrSize] = useState<QrSize>(1024);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [qrSvg, setQrSvg] = useState("");
  const [savedQrs, setSavedQrs] = useState<SavedQr[]>([]);
  const [search, setSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCard(safeLoad(STORAGE_CARD, DEFAULT_CARD));
    setSavedQrs(safeLoad(STORAGE_QR, []));
  }, []);

  const vCard = useMemo(() => toVCard(card), [card]);

  const encodedQr = useMemo(() => {
    if (qrType === "vcard") return vCard;
    if (qrType === "wifi") return `WIFI:T:${wifiEnc};S:${wifiSsid};P:${wifiPass};;`;
    if (qrType === "email") return `mailto:${qrValue}`;
    if (qrType === "phone") return `tel:${qrValue}`;
    if (qrType === "sms") return `SMSTO:${qrValue}:${smsMessage}`;
    return qrValue;
  }, [qrType, qrValue, wifiEnc, wifiSsid, wifiPass, smsMessage, vCard]);

  useEffect(() => {
    let active = true;
    const value = encodedQr.trim() || " ";
    Promise.all([
      QRCode.toDataURL(value, { width: qrSize, margin: 4, errorCorrectionLevel: qrError, color: { dark: fg, light: bg } }),
      QRCode.toString(value, { type: "svg", margin: 4, errorCorrectionLevel: qrError, color: { dark: fg, light: bg } }),
    ]).then(([data, svg]) => {
      if (!active) return;
      setQrDataUrl(data);
      setQrSvg(svg);
    }).catch(() => {
      if (!active) return;
      setQrDataUrl("");
      setQrSvg("");
    });
    return () => { active = false; };
  }, [encodedQr, fg, bg, qrError, qrSize]);

  function update<K extends keyof CardData>(key: K, value: CardData[K]) {
    setCard((prev) => ({ ...prev, [key]: value }));
  }

  function saveCard() {
    localStorage.setItem(STORAGE_CARD, JSON.stringify(card));
    alert("บันทึกนามบัตรในเครื่องแล้ว");
  }

  function resetCard() {
    setCard(DEFAULT_CARD);
    localStorage.setItem(STORAGE_CARD, JSON.stringify(DEFAULT_CARD));
  }

  function handlePhoto(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update("photo", String(reader.result));
    reader.readAsDataURL(file);
  }

  function downloadVcf() {
    downloadBlob(vCard, "Laem-Bunwan.vcf", "text/vcard;charset=utf-8");
  }

  async function shareCard() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: `${card.nameTh} — Digital Name Card`, url });
    } else {
      await navigator.clipboard.writeText(url);
      alert("คัดลอกลิงก์แล้ว");
    }
  }

  function createCardQr() {
    setQrType("vcard");
    setTab("qr");
  }

  function saveQr() {
    const item: SavedQr = {
      id: crypto.randomUUID(),
      name: `${qrType.toUpperCase()} QR`,
      type: qrType,
      value: encodedQr,
      fg,
      bg,
      error: qrError,
      size: qrSize,
    };
    const next = [item, ...savedQrs];
    setSavedQrs(next);
    localStorage.setItem(STORAGE_QR, JSON.stringify(next));
  }

  function deleteQr(id: string) {
    const next = savedQrs.filter((item) => item.id !== id);
    setSavedQrs(next);
    localStorage.setItem(STORAGE_QR, JSON.stringify(next));
  }

  function loadQr(item: SavedQr) {
    setQrType(item.type);
    setQrValue(item.value);
    setFg(item.fg);
    setBg(item.bg);
    setQrError(item.error ?? "H");
    setQrSize(item.size ?? 1024);
    setTab("qr");
  }

  function downloadPng() {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `noah-qr-${qrSize}px.png`;
    a.click();
  }

  function downloadSvg() {
    if (!qrSvg) return;
    downloadBlob(qrSvg, "noah-qr-print.svg", "image/svg+xml");
  }

  const socials = [
    ["LINE", card.line ? `https://line.me/R/ti/p/~${card.line}` : ""],
    ["TikTok", card.tiktok],
    ["YouTube", card.youtube],
    ["Facebook", card.facebook],
    ["Facebook Page", card.facebookPage],
    ["Instagram", card.instagram],
    ["WhatsApp", card.whatsapp],
    ["LinkedIn", card.linkedin],
  ].filter(([, url]) => url);

  const filteredSaved = savedQrs.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-block">
          <div className="brand-mark">N</div>
          <div><strong>NOAH DIGITAL</strong><span>NAME CARD & QR GENERATOR</span></div>
        </div>
        <nav className="tabs">
          <button className={tab === "card" ? "active" : ""} onClick={() => setTab("card")}>นามบัตร</button>
          <button className={tab === "qr" ? "active" : ""} onClick={() => setTab("qr")}>QR Generator</button>
          <button className={tab === "saved" ? "active" : ""} onClick={() => setTab("saved")}>บันทึกไว้</button>
        </nav>
      </header>

      <section className="hero-strip">
        <div><span className="kicker">DIGITAL IDENTITY • ONE TAP CONNECTION</span><h1>Digital Name Card <em>& QR Generator</em></h1><p>สร้างนามบัตรดิจิทัลและ QR Code ในที่เดียว ใช้งานบนมือถือได้ทันที และบันทึกข้อมูลไว้ในเครื่องโดยไม่ต้องสมัครสมาชิก</p></div>
        <div className="hero-badge">PURPLE • BLUE • GOLD</div>
      </section>

      {tab === "card" && (
        <section className="workspace-grid">
          <div className="editor-panel">
            <div className="panel-title"><div><span>01</span><h2>Digital Name Card Builder</h2></div><div className="row-actions"><button onClick={saveCard}>บันทึก</button><button className="ghost" onClick={resetCard}>รีเซ็ต</button></div></div>

            <div className="photo-row">
              <img src={card.photo || "/noah-profile.jpg"} alt="รูปโปรไฟล์" />
              <div><strong>รูปโปรไฟล์</strong><p>อัปโหลดจากเครื่องของคุณ</p><button onClick={() => fileRef.current?.click()}>เลือกรูป</button><input ref={fileRef} hidden type="file" accept="image/*" onChange={(e) => handlePhoto(e.target.files?.[0])} /></div>
            </div>

            <div className="form-grid">
              <label><span>ชื่อ-นามสกุล (ไทย)</span><input value={card.nameTh} onChange={(e) => update("nameTh", e.target.value)} /></label>
              <label><span>Name (English)</span><input value={card.nameEn} onChange={(e) => update("nameEn", e.target.value)} /></label>
              <label><span>ตำแหน่ง</span><input value={card.titleTh} onChange={(e) => update("titleTh", e.target.value)} /></label>
              <label><span>Position (English)</span><input value={card.titleEn} onChange={(e) => update("titleEn", e.target.value)} /></label>
              <label><span>บริษัท / องค์กร</span><input value={card.company} onChange={(e) => update("company", e.target.value)} /></label>
              <label><span>โทรศัพท์</span><input value={card.phone} onChange={(e) => update("phone", e.target.value)} /></label>
              <label><span>อีเมล</span><input value={card.email} onChange={(e) => update("email", e.target.value)} /></label>
              <label><span>เว็บไซต์</span><input value={card.website} onChange={(e) => update("website", e.target.value)} /></label>
              <label className="wide"><span>ที่อยู่</span><input value={card.address} onChange={(e) => update("address", e.target.value)} /></label>
              <label><span>LINE ID</span><input value={card.line} onChange={(e) => update("line", e.target.value)} /></label>
              <label><span>TikTok URL</span><input value={card.tiktok} onChange={(e) => update("tiktok", e.target.value)} /></label>
              <label><span>YouTube URL</span><input value={card.youtube} onChange={(e) => update("youtube", e.target.value)} /></label>
              <label><span>Facebook URL</span><input value={card.facebook} onChange={(e) => update("facebook", e.target.value)} /></label>
              <label><span>Instagram URL</span><input value={card.instagram} onChange={(e) => update("instagram", e.target.value)} /></label>
              <label><span>WhatsApp URL</span><input value={card.whatsapp} onChange={(e) => update("whatsapp", e.target.value)} /></label>
              <label><span>LinkedIn URL</span><input value={card.linkedin} onChange={(e) => update("linkedin", e.target.value)} /></label>
              <label className="wide"><span>คำแนะนำตัว</span><textarea value={card.bio} onChange={(e) => update("bio", e.target.value)} /></label>
            </div>

            <div className="theme-row">
              <span>ธีม:</span>
              <button className={theme === "premium" ? "active" : ""} onClick={() => setTheme("premium")}>Premium</button>
              <button className={theme === "light" ? "active" : ""} onClick={() => setTheme("light")}>Clean Light</button>
              <button className={theme === "executive" ? "active" : ""} onClick={() => setTheme("executive")}>Executive</button>
            </div>
          </div>

          <aside className="preview-sticky">
            <div className={`digital-card theme-${theme}`}>
              <div className="card-topline"><span>NOAH</span><small>DIGITAL NAME CARD</small></div>
              <div className="avatar-wrap"><img src={card.photo || "/noah-profile.jpg"} alt={card.nameTh} /></div>
              <h2>{card.nameTh}</h2>
              <p className="name-en">{card.nameEn}</p>
              <div className="role"><strong>{card.titleTh}</strong><span>{card.titleEn}</span></div>
              <p className="bio">{card.bio}</p>
              <div className="quick-actions">
                <a href={`tel:${card.phone.replace(/\s+/g, "")}`}>โทร</a>
                <a href={`mailto:${card.email}`}>อีเมล</a>
                <a href={card.website} target="_blank" rel="noreferrer">เว็บไซต์</a>
                <a href={card.line ? `https://line.me/R/ti/p/~${card.line}` : "#"} target="_blank" rel="noreferrer">LINE</a>
              </div>
              <div className="details"><span>{card.phone}</span><span>{card.email}</span><span>{card.address}</span></div>
              <div className="social-chips">{socials.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer">{label}</a>)}</div>
              <div className="card-buttons"><button onClick={downloadVcf}>บันทึก Contact (.vcf)</button><button onClick={createCardQr}>สร้าง QR</button><button onClick={shareCard}>แชร์</button></div>
            </div>
          </aside>
        </section>
      )}

      {tab === "qr" && (
        <section className="qr-workspace">
          <div className="qr-controls">
            <div className="panel-title"><div><span>02</span><h2>QR Generator</h2></div></div>
            <div className="qr-types">
              {(["url", "text", "wifi", "email", "phone", "sms", "vcard"] as QrType[]).map((type) => <button key={type} className={qrType === type ? "active" : ""} onClick={() => setQrType(type)}>{type.toUpperCase()}</button>)}
            </div>

            {qrType !== "wifi" && qrType !== "vcard" && <label className="stack-field"><span>{qrType === "text" ? "ข้อความ" : qrType === "email" ? "อีเมล" : qrType === "phone" || qrType === "sms" ? "เบอร์โทร" : "URL"}</span><input value={qrValue} onChange={(e) => setQrValue(e.target.value)} placeholder="กรอกข้อมูลที่ต้องการสร้าง QR" /></label>}
            {qrType === "sms" && <label className="stack-field"><span>ข้อความ SMS</span><textarea value={smsMessage} onChange={(e) => setSmsMessage(e.target.value)} /></label>}
            {qrType === "wifi" && <div className="wifi-grid"><label><span>Wi-Fi Name (SSID)</span><input value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} /></label><label><span>Password</span><input value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} /></label><label><span>Security</span><select value={wifiEnc} onChange={(e) => setWifiEnc(e.target.value)}><option>WPA</option><option>WEP</option><option>nopass</option></select></label></div>}
            {qrType === "vcard" && <div className="notice-box">QR นี้จะเก็บข้อมูล vCard จากนามบัตรปัจจุบันโดยตรง เมื่อสแกนสามารถเพิ่ม Contact ได้ทันที</div>}

            <div className="color-grid">
              <label><span>สี QR</span><input type="color" value={fg} onChange={(e) => setFg(e.target.value)} /></label>
              <label><span>พื้นหลัง</span><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></label>
              <label><span>Error Correction</span><select value={qrError} onChange={(e) => setQrError(e.target.value as QrError)}><option value="L">L — 7%</option><option value="M">M — 15%</option><option value="Q">Q — 25%</option><option value="H">H — 30% (แนะนำ)</option></select></label>
              <label><span>ขนาด PNG</span><select value={qrSize} onChange={(e) => setQrSize(Number(e.target.value) as QrSize)}><option value={512}>512 × 512 px</option><option value={1024}>1024 × 1024 px</option><option value={2048}>2048 × 2048 px</option></select></label>
            </div>
            <div className="notice-box">Print-safe: ใช้ Quiet Zone 4 modules อัตโนมัติ • SVG เหมาะสำหรับงานพิมพ์ • H เหมาะเมื่อ QR มีโลโก้หรือมีโอกาสถูกบังบางส่วน</div>
            <div className="row-actions wrap"><button onClick={saveQr}>บันทึก QR</button><button className="ghost" onClick={() => navigator.clipboard.writeText(encodedQr)}>คัดลอกข้อมูล</button><button className="ghost" onClick={() => { setQrValue(""); setWifiSsid(""); setWifiPass(""); setSmsMessage(""); setQrError("H"); setQrSize(1024); }}>รีเซ็ต</button></div>
          </div>

          <div className="qr-preview-panel">
            <div className="qr-card"><span className="kicker">LIVE PREVIEW</span><div className="qr-image-wrap">{qrDataUrl && <img src={qrDataUrl} alt="Generated QR Code" />}</div><strong>{qrType.toUpperCase()} QR CODE</strong><p>Quiet Zone 4 • Error {qrError} • PNG {qrSize}px • สร้างในเบราว์เซอร์ของคุณ ไม่ส่งข้อมูลไปยังบริการภายนอก</p><div className="row-actions center"><button onClick={downloadPng}>ดาวน์โหลด PNG</button><button className="ghost" onClick={downloadSvg}>ดาวน์โหลด SVG</button></div></div>
          </div>
        </section>
      )}

      {tab === "saved" && (
        <section className="saved-section">
          <div className="saved-head"><div><span className="kicker">LOCAL STORAGE</span><h2>รายการที่บันทึกไว้</h2><p>ข้อมูลชุดนี้อยู่ในเบราว์เซอร์เครื่องนี้เท่านั้น</p></div><div className="stat-card"><strong>{savedQrs.length}</strong><span>Saved QR</span></div></div>
          <input className="search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="ค้นหา QR ที่บันทึกไว้" />
          <div className="saved-grid">
            <article className="roadmap-card"><span>COMING SOON</span><h3>Dynamic QR & Analytics</h3><p>แก้ปลายทาง QR ภายหลังและดูสถิติการสแกน จะเพิ่มในเวอร์ชันถัดไป</p><button disabled>ยังไม่เปิดใช้งาน</button></article>
            {filteredSaved.map((item) => <article className="saved-card" key={item.id}><span>{item.type.toUpperCase()}</span><h3>{item.name}</h3><p>{item.value.slice(0, 90)}</p><div className="row-actions wrap"><button onClick={() => loadQr(item)}>เปิดแก้ไข</button><button className="ghost danger" onClick={() => deleteQr(item.id)}>ลบ</button></div></article>)}
          </div>
        </section>
      )}

      <footer>NOAH DIGITAL • Digital Name Card & QR Generator • Local-first MVP</footer>
    </main>
  );
}
