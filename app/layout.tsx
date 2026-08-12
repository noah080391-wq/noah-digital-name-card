import type { Metadata } from "next";
import "./globals.css";
import "./mascot.css";
import AiMascot from "./AiMascot";

export const metadata: Metadata = {
  title: "NOAH Digital — Digital Name Card",
  description: "Digital Name Card & QR Generator with an interactive AI mascot.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>
        {children}
        <AiMascot />
      </body>
    </html>
  );
}
