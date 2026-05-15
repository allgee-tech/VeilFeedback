import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { User } from 'firebase/auth';
import { Feedback } from '../types';
import { MessageSquare, Clock, CheckCircle2 } from 'lucide-react';
import { ResponseThread } from './ResponseThread';
import { motion, AnimatePresence } from 'motion/react';

export function UserDashboard({ user }: { user: User | null }) {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    if (!user) return;

    const feedbackPath = 'feedback';
    const q = query(
      collection(db, feedbackPath),
      where('authorId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Feedback));
      setFeedbacks(data);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, feedbackPath);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  if (loading) {
    return <div className="text-center py-12 italic opacity-50">Loading your feedback history...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-bold text-3xl text-white">My History</h2>
        <div className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500 bg-slate-900 border border-slate-800 px-3 py-1 rounded-full">
          ID: {user?.uid.slice(0, 8)} • SECURE
        </div>
      </div>

      {feedbacks.length === 0 ? (
        <div className="bg-slate-900 rounded-2xl p-12 text-center border border-dashed border-slate-800">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 text-slate-700" />
          <h3 className="text-lg font-bold text-slate-300">No feedback sent yet</h3>
          <p className="text-sm text-slate-500">Your submitted reports will appear here securely.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {feedbacks.map((fb) => (
              <motion.div
                key={fb.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`
                  bg-slate-900 rounded-2xl p-6 border transition-all cursor-pointer group
                  ${selectedFeedback?.id === fb.id ? 'border-indigo-500/50 ring-1 ring-indigo-500/30 bg-slate-900' : 'border-slate-800 hover:border-slate-700 hover:bg-slate-800/30'}
                `}
                onClick={() => setSelectedFeedback(selectedFeedback?.id === fb.id ? null : fb)}
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1">
                    <p className={`text-slate-200 transition-colors ${selectedFeedback?.id === fb.id ? '' : 'line-clamp-2'}`}>
                      {fb.content}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {fb.status === 'responded' ? (
                      <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        Responded
                      </span>
                    ) : (
                      <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
                        Pending
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    {fb.createdAt?.toDate().toLocaleDateString(undefined, { 
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                    })}
                  </div>
                  <div className="group-hover:text-indigo-400 transition-colors flex items-center gap-1 font-bold uppercase tracking-tighter">
                    {selectedFeedback?.id === fb.id ? 'Close Thread' : 'View Thread →'}
                  </div>
                </div>

                <AnimatePresence>
                  {selectedFeedback?.id === fb.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="pt-6 border-t border-slate-800 mt-4">
                        <ResponseThread feedbackId={fb.id} isAdmin={false} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
