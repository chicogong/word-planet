import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Word Planet | 单词星球',
  description: 'AI 词根拆解学习器，看懂每个英语单词的 DNA (A root-word learning explorer).',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-50 text-slate-800 antialiased selection:bg-teal-200`}>
        {children}
      </body>
    </html>
  );
}
