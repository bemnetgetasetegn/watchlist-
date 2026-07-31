'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Film, Copy, Check, ArrowRight, Sparkles, Users } from 'lucide-react';
import { setCoupleId } from '@/lib/couple';
import { createCouple, joinCouple } from '@/features/couple/actions';

type Step = 'choose' | 'create' | 'join' | 'created';

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('choose');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // Create form state
  const [himName, setHimName] = useState('');
  const [herName, setHerName] = useState('');
  const [createdCouple, setCreatedCouple] = useState<{ id: string; invite_code: string; him_name: string; her_name: string } | null>(null);

  // Join form state
  const [inviteCode, setInviteCode] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!himName.trim() || !herName.trim()) return;
    setLoading(true);
    setError('');
    try {
      const couple = await createCouple(himName.trim(), herName.trim());
      setCreatedCouple(couple);
      setCoupleId(couple.id);
      setStep('created');
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setLoading(true);
    setError('');
    try {
      const couple = await joinCouple(inviteCode.trim());
      setCoupleId(couple.id);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid invite code.');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    if (createdCouple) {
      await navigator.clipboard.writeText(createdCouple.invite_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#1a0a1a] to-[#0F172A]" />
        <div className="absolute top-1/4 left-1/3 w-72 h-72 bg-primary/15 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 w-72 h-72 bg-secondary/15 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center mb-8"
        >
          <div className="w-16 h-16 rounded-3xl bg-gradient-romantic flex items-center justify-center mb-4 shadow-glow-pink">
            <Film className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-white">Our Movie Date</h1>
          <p className="text-text-secondary text-sm mt-1">Your romantic movie space</p>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Choose step */}
          {step === 'choose' && (
            <motion.div
              key="choose"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-card p-8"
            >
              <h2 className="text-2xl font-serif font-semibold text-white text-center mb-2">
                Welcome ❤️
              </h2>
              <p className="text-text-secondary text-center text-sm mb-8">
                Create a shared movie space with your partner or join one they created.
              </p>

              <div className="space-y-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStep('create')}
                  className="w-full flex items-center gap-4 p-5 rounded-2xl bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 hover:border-primary/60 transition-all group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-romantic flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-white group-hover:text-primary transition-colors">Create our space</p>
                    <p className="text-xs text-text-muted mt-0.5">Start fresh & invite your partner</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-text-muted ml-auto group-hover:text-primary transition-colors" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStep('join')}
                  className="w-full flex items-center gap-4 p-5 rounded-2xl glass border border-dark-border hover:border-secondary/30 transition-all group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-secondary/20 border border-secondary/30 flex items-center justify-center flex-shrink-0">
                    <Users className="w-6 h-6 text-secondary" />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-white group-hover:text-secondary transition-colors">Join with code</p>
                    <p className="text-xs text-text-muted mt-0.5">Your partner already created a space</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-text-muted ml-auto group-hover:text-secondary transition-colors" />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Create step */}
          {step === 'create' && (
            <motion.div
              key="create"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-card p-8"
            >
              <button
                onClick={() => setStep('choose')}
                className="text-text-muted hover:text-white text-sm mb-6 block"
              >
                ← Back
              </button>
              <h2 className="text-2xl font-serif font-semibold text-white mb-2">Let us know who you are ❤️</h2>
              <p className="text-text-secondary text-sm mb-6">Enter your names so we can personalize your experience.</p>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">His name 👨</label>
                  <input
                    type="text"
                    value={himName}
                    onChange={e => setHimName(e.target.value)}
                    placeholder="e.g. Alex"
                    className="w-full px-4 py-3 rounded-xl glass border border-dark-border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 bg-transparent text-white placeholder-text-muted outline-none transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">Her name 👩</label>
                  <input
                    type="text"
                    value={herName}
                    onChange={e => setHerName(e.target.value)}
                    placeholder="e.g. Sam"
                    className="w-full px-4 py-3 rounded-xl glass border border-dark-border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 bg-transparent text-white placeholder-text-muted outline-none transition-all"
                    required
                  />
                </div>

                {error && <p className="text-red-400 text-sm">{error}</p>}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-romantic text-white font-semibold hover:opacity-90 disabled:opacity-50 transition-all"
                >
                  {loading ? 'Creating...' : 'Create Our Space ❤️'}
                </motion.button>
              </form>
            </motion.div>
          )}

          {/* Created step */}
          {step === 'created' && createdCouple && (
            <motion.div
              key="created"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className="text-5xl mb-4"
              >
                🎉
              </motion.div>
              <h2 className="text-2xl font-serif font-semibold text-white mb-2">
                Your space is ready!
              </h2>
              <p className="text-text-secondary text-sm mb-6">
                Share this code with <span className="text-primary">{createdCouple.her_name}</span> so they can join.
              </p>

              <div className="glass rounded-2xl p-4 mb-6 border border-primary/20">
                <p className="text-xs text-text-muted mb-2">Invite Code</p>
                <p className="text-3xl font-mono font-bold gradient-text tracking-widest">{createdCouple.invite_code}</p>
              </div>

              <button
                onClick={copyCode}
                className="flex items-center gap-2 mx-auto mb-6 px-5 py-2.5 rounded-full glass border border-dark-border hover:border-primary/30 transition-all text-sm font-medium"
              >
                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-text-muted" />}
                {copied ? 'Copied!' : 'Copy Code'}
              </button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => router.push('/dashboard')}
                className="w-full py-3.5 rounded-xl bg-gradient-romantic text-white font-semibold hover:opacity-90 transition-all"
              >
                Enter Our Space →
              </motion.button>
            </motion.div>
          )}

          {/* Join step */}
          {step === 'join' && (
            <motion.div
              key="join"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-card p-8"
            >
              <button onClick={() => setStep('choose')} className="text-text-muted hover:text-white text-sm mb-6 block">
                ← Back
              </button>
              <h2 className="text-2xl font-serif font-semibold text-white mb-2">Join your partner 💕</h2>
              <p className="text-text-secondary text-sm mb-6">
                Enter the 6-character code your partner shared with you.
              </p>

              <form onSubmit={handleJoin} className="space-y-4">
                <input
                  type="text"
                  value={inviteCode}
                  onChange={e => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="e.g. MOON42"
                  maxLength={6}
                  className="w-full px-4 py-4 rounded-xl glass border border-dark-border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 bg-transparent text-white placeholder-text-muted outline-none transition-all text-center text-2xl font-mono font-bold tracking-widest"
                  required
                />

                {error && <p className="text-red-400 text-sm text-center">{error}</p>}

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading || inviteCode.length !== 6}
                  className="w-full py-3.5 rounded-xl bg-gradient-romantic text-white font-semibold hover:opacity-90 disabled:opacity-50 transition-all"
                >
                  {loading ? 'Joining...' : 'Join Our Space ❤️'}
                </motion.button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
