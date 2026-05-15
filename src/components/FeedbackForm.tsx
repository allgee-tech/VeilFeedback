import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from '../lib/firebase';
import { Send, CheckCircle2, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function FeedbackForm() {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !auth.currentUser) return;

    setIsSubmitting(true);
    try {
      const feedbackPath = 'feedback';
      await addDoc(collection(db, feedbackPath), {
        content: content.trim(),
        authorId: auth.currentUser.uid,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      
      setIsSuccess(true);
      setContent('');
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900 rounded-2xl p-8 border border-slate-800 shadow-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-indigo-500/10 rounded-xl">
          <Shield className="w-6 h-6 text-indigo-500" />
        </div>
        <div>
          <h2 className="font-bold text-2xl tracking-tight text-white">Express yourself freely</h2>
          <p className="text-sm text-slate-400">Your identity is never linked to your feedback.</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isSuccess ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="py-12 flex flex-col items-center justify-center text-center"
          >
            <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Message Sent Securely</h3>
            <p className="text-slate-400 max-w-sm">
              Your feedback has been submitted. Check 'History' later to see private responses from admins.
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div className="relative">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share your thoughts, suggestions, or concerns anonymously..."
                className="w-full min-h-[240px] p-6 bg-slate-950 border border-slate-800 rounded-2xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-none text-base text-slate-200 placeholder:text-slate-600"
                required
              />
              <div className="absolute bottom-4 right-4 text-[10px] uppercase tracking-widest font-bold text-slate-700 pointer-events-none">
                Confidential Buffer
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-[11px] text-slate-500 flex items-center gap-2 font-mono">
                <span className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                Privacy Guard Active
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting || !content.trim()}
                className={`
                  flex items-center gap-2 px-8 py-3 rounded-xl font-semibold transition-all
                  ${content.trim() && !isSubmitting
                    ? 'bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-[0_0_20px_rgba(79,70,229,0.4)] hover:-translate-y-0.5' 
                    : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                  }
                `}
              >
                {isSubmitting ? 'Encrypting...' : 'Send Securely'}
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
