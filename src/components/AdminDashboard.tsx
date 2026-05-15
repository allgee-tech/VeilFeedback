import { useEffect, useState } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { Feedback } from '../types';
import { Filter, Search, ArrowRight, User as UserIcon } from 'lucide-react';
import { ResponseThread } from './ResponseThread';
import { motion, AnimatePresence } from 'motion/react';

export function AdminDashboard() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'responded'>('all');

  useEffect(() => {
    const feedbackPath = 'feedback';
    const q = query(
      collection(db, feedbackPath),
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
  }, []);

  const filtered = feedbacks.filter(fb => {
    if (filter === 'all') return true;
    return fb.status === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-bold text-3xl text-white tracking-tight">Command Center</h2>
          <p className="text-sm text-slate-500 font-mono uppercase tracking-widest flex items-center gap-2 mt-1">
             <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
             Live Security Monitor
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-xl border border-slate-800">
          {(['all', 'pending', 'responded'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`
                px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all
                ${filter === f ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'text-slate-500 hover:text-slate-300'}
              `}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
        {/* Table Header */}
        <div className="grid grid-cols-[1fr,150px,120px,40px] gap-4 px-8 py-4 bg-slate-950/50 border-b border-slate-800 text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">
          <span>Submission</span>
          <span>Timestamp</span>
          <span>State</span>
          <span />
        </div>

        <div className="divide-y divide-slate-800">
          {loading ? (
             <div className="p-12 text-center text-sm font-mono text-slate-600 uppercase tracking-widest animate-pulse">Decrypting Feedback Clusters...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-sm italic text-slate-600">No signals matching current filter criteria.</div>
          ) : (
            filtered.map((fb) => (
              <div key={fb.id} className="group transition-colors duration-500">
                <div 
                  className={`
                    grid grid-cols-[1fr,150px,120px,40px] gap-4 px-8 py-6 items-center cursor-pointer transition-all
                    ${selectedId === fb.id ? 'bg-indigo-500/5' : 'hover:bg-slate-800/40'}
                  `}
                  onClick={() => setSelectedId(selectedId === fb.id ? null : fb.id)}
                >
                  <div className="flex flex-col gap-1 pr-4">
                    <p className={`text-sm transition-colors ${selectedId === fb.id ? 'text-indigo-300' : 'text-slate-300 group-hover:text-white'}`}>
                      {fb.content.slice(0, 80)}{fb.content.length > 80 ? '...' : ''}
                    </p>
                    <div className="flex items-center gap-2">
                       <span className="text-[9px] font-mono text-slate-600 uppercase tracking-tighter">ANON_PRX_{fb.id.slice(0, 8)}</span>
                    </div>
                  </div>
                  
                  <div className="text-[11px] font-mono text-slate-500">
                    {fb.createdAt?.toDate().toLocaleDateString(undefined, { 
                      month: 'short', day: 'numeric', year: 'numeric' 
                    })}
                  </div>

                  <div>
                    <span className={`
                      text-[9px] uppercase tracking-widest font-bold px-2 py-1 rounded-md border
                      ${fb.status === 'responded' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}
                    `}>
                      {fb.status}
                    </span>
                  </div>

                  <div className={`transition-transform duration-300 text-slate-600 ${selectedId === fb.id ? 'rotate-90 text-indigo-500' : 'group-hover:translate-x-1 group-hover:text-slate-400'}`}>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                <AnimatePresence>
                  {selectedId === fb.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-slate-950/30 overflow-hidden"
                    >
                      <div className="px-8 pb-8 pt-2">
                        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800 shadow-inner mb-6">
                           <div className="flex items-center gap-2 mb-4">
                             <UserIcon className="w-4 h-4 text-slate-600" />
                             <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">Original Submission</h4>
                           </div>
                           <p className="text-lg leading-relaxed text-slate-200 italic">
                             "{fb.content}"
                           </p>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                             <div className="p-1.5 bg-indigo-500/10 rounded-lg">
                               <ShieldCheck className="w-4 h-4 text-indigo-400" />
                             </div>
                             <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-indigo-400">Secure Response Channel</h4>
                          </div>
                          <ResponseThread feedbackId={fb.id} isAdmin={true} />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ShieldCheck(props: any) {
  return (
    <svg 
      {...props}
      xmlns="http://www.w3.org/2003/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
