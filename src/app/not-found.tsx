'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Film, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-dark via-[#1a0a1a] to-dark" />
      <div className="absolute top-1/4 left-1/3 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/3 w-72 h-72 bg-secondary/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 text-center glass-card p-12 max-w-md"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-6xl mb-4"
        >
          🎬
        </motion.div>
        <h1 className="text-3xl font-serif font-bold text-white mb-2">Scene not found</h1>
        <p className="text-text-secondary mb-8">Looks like this reel got lost. Let&apos;s get back to our movie night.</p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-romantic text-white font-semibold hover:opacity-90 transition-all"
        >
          <Home className="w-4 h-4" /> Go Home
        </Link>
      </motion.div>
    </div>
  );
}
