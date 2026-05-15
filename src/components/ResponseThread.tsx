import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from '../lib/firebase';
import { Response } from '../types';
import { Send, User as UserIcon, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ResponseThreadProps {
  feedbackId: string;
  isAdmin: boolean;
}

export function ResponseThread({ feedbackId, isAdmin }: ResponseThreadProps) {
  const [responses, setResponses] = useState<Response[]>([]);
  const [newResponse, setNewResponse] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const responsesPath = `feedback/${feedbackId}/responses`;
    const q = query(
      collection(db, responsesPath),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Response));
      setResponses(data);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, responsesPath);
    });

    return () => unsubscribe();
  }, [feedbackId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResponse.trim() || !auth.currentUser) return;

    setIsSubmitting(true);
    try {
      const responsesPath = `feedback/${feedbackId}/responses`;
      await addDoc(collection(db, responsesPath), {
        content: newResponse.trim(),
        adminId: auth.currentUser.uid,
        adminEmail: auth.currentUser.email,
        createdAt: serverTimestamp(),
      });
      
      // Update parent feedback status
      const feedbackRef = doc(db, 'feedback', feedbackId);
      await updateDoc(feedbackRef, {
        status: 'responded',
        updatedAt: serverTimestamp()
      });

      setNewResponse('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `feedback/${feedbackId}/responses`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {responses.length === 0 ? (
            <div className="text-[11px] font-mono text-slate-600 uppercase tracking-widest py-2">
              • Securely listening for incoming admin signals...
            </div>
          ) : (
            responses.map((resp) => {
              const isRecent = resp.createdAt && (Date.now() - resp.createdAt.toMillis() < 60000); // 1 minute
              
              return (
                <motion.div
                  key={resp.id}
                  initial={{ opacity: 0, x: -10, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className="flex flex-col items-start relative w-full"
                >
                  <div className="flex items-center gap-2 mb-2 w-full">
                    <div className="p-1 px-2 bg-indigo-500/20 rounded-md border border-indigo-500/30 flex items-center gap-1.5">
                      <span className="text-[9px] font-bold uppercase tracking-widest text-indigo-400">
                        ADMIN_GATEWAY
                      </span>
                      {isRecent && (
                        <motion.span 
                          animate={{ opacity: [1, 0.4, 1] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                          className="w-1.5 h-1.5 bg-indigo-400 rounded-full"
                        />
                      )}
                    </div>
                    <span className="text-[9px] font-mono text-slate-600">
                      SESS_{resp.createdAt?.toDate().getTime().toString().slice(-6)}
                    </span>
                    {isRecent && (
                      <span className="text-[8px] font-bold bg-indigo-600 text-white px-1.5 py-0.5 rounded ml-auto animate-pulse">
                        NEW SIGNAL
                      </span>
                    )}
                  </div>
                  <div className={`
                    rounded-2xl rounded-tl-none p-5 text-sm text-slate-200 border max-w-[85%] shadow-lg transition-all duration-1000
                    ${isRecent 
                      ? 'bg-indigo-600/20 border-indigo-500/40 shadow-indigo-500/10' 
                      : 'bg-indigo-600/10 border-indigo-500/20'
                    }
                  `}>
                    {resp.content}
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {isAdmin && (
        <form onSubmit={handleSubmit} className="relative mt-8 pt-6 border-t border-slate-800">
          <div className="relative group">
            <textarea
              value={newResponse}
              onChange={(e) => setNewResponse(e.target.value)}
              placeholder="Draft an encrypted reply..."
              className="w-full min-h-[120px] p-5 bg-slate-950 border border-slate-800 rounded-2xl focus:border-indigo-500 focus:ring-0 transition-all text-sm text-slate-200 placeholder:text-slate-600 resize-none"
              required
            />
            <div className="absolute top-2 right-4 text-[9px] font-mono uppercase tracking-tighter text-slate-800">
              E2E Encryption Ready
            </div>
          </div>
          
          <div className="flex justify-end mt-3">
            <button
              type="submit"
              disabled={isSubmitting || !newResponse.trim()}
              className={`
                flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all
                ${newResponse.trim() && !isSubmitting
                  ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/10' 
                  : 'bg-slate-800 text-slate-600'
                }
              `}
            >
              {isSubmitting ? (
                <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Send Response
                  <Send className="w-3 h-3" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
