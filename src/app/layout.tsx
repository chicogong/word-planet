import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "AI 词根拆解学习器，像拆积木一样看懂每个英语单词的 DNA (A root-word learning explorer).",
  keywords: ["词根", "英语词汇", "Word Planet", "Aimake", "词族树"],
  authors: [{ name: "Aimake Labs" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_NAME,
    description: "AI 词根探索与词族树，面向 12 岁以上学习者。",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "zh_CN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: "AI 词根拆解学习器 — Word Planet",
  },
  robots: {
    index: true,
    follow: true,
  },
};

import { AimakeOrbit } from "@/components/AimakeOrbit";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body
        className={`${inter.className} bg-slate-50 text-slate-800 antialiased selection:bg-teal-200`}
      >
        {children}
        <AimakeOrbit />
      </body>
    </html>
  );
}
