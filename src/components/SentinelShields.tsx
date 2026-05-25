import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, ShieldAlert, Cpu, Box, Database, Lock, Unlock, Hash, Terminal, Power } from 'lucide-react';

export function SentinelShields() {
  const [firewallActive, setFirewallActive] = useState(true);
  const [tamperLock, setTamperLock] = useState(false);
  const [exposure, setExposure] = useState(12500.00);
  const [logs, setLogs] = useState<string[]>([]);
  const [sequenceCounter, setSequenceCounter] = useState(4200);

  useEffect(() => {
    const interval = setInterval(() => {
      if (firewallActive && !tamperLock) {
        setSequenceCounter(prev => prev + 1);
        if (Math.random() > 0.8) {
          setExposure(prev => prev + (Math.random() * 500));
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [firewallActive, tamperLock]);

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 15));
  };

  const handleTestIntrusion = () => {
    addLog("!! [FIREWALL BREACH DETECTED] Requested amount exceeds strict maximum limit!");
    addLog("!! [HARDWARE LOCK] Engaging system tamper lock. Rejecting execution pipeline immediately.");
    setTamperLock(true);
  };

  const handleOverride = () => {
    setTamperLock(false);
    addLog("[ACTION] System tamper lock manually disengaged. Restoring execution capabilities.");
  };

  const handleRebuild = () => {
    addLog("[REBUILD KIT] Starting state serialization sequence...");
    addLog("[REBUILD KIT] Master build deployment completed successfully.");
    setSequenceCounter(4200);
    setExposure(0);
    setTamperLock(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-5xl mx-auto flex flex-col gap-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Asymmetric Cognitive Firewall */}
        <div className="col-span-1 md:col-span-2 bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4">
             {tamperLock ? (
               <ShieldAlert className="w-8 h-8 text-rose-500 animate-pulse" />
             ) : (
               <Shield className="w-8 h-8 text-cyan-500" />
             )}
          </div>
          <div className="p-6 border-b border-neutral-800 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${tamperLock ? 'bg-rose-950/50 border-rose-800' : 'bg-cyan-950/50 border-cyan-800'}`}>
              <Lock className={`w-6 h-6 ${tamperLock ? 'text-rose-400' : 'text-cyan-400'}`} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Asymmetric Cognitive Firewall</h2>
              <p className="text-sm text-neutral-400">Hardware-Level Defensive Protection</p>
            </div>
          </div>
          
          <div className="p-6 grid grid-cols-2 gap-4">
            <div className="bg-neutral-950 p-4 rounded-lg border border-neutral-800">
              <div className="text-xs text-neutral-500 mb-1">Status</div>
              <div className={`text-sm font-bold ${firewallActive ? 'text-emerald-400' : 'text-neutral-500'}`}>
                {firewallActive ? 'ACTIVE' : 'OFFLINE'}
              </div>
            </div>
            <div className="bg-neutral-950 p-4 rounded-lg border border-neutral-800">
              <div className="text-xs text-neutral-500 mb-1">Tamper Lock</div>
              <div className={`text-sm font-bold ${tamperLock ? 'text-rose-500' : 'text-emerald-400'}`}>
                {tamperLock ? 'ENGAGED - BLOCKED' : 'CLEAR - SECURE'}
              </div>
            </div>
            <div className="bg-neutral-950 p-4 rounded-lg border border-neutral-800">
              <div className="text-xs text-neutral-500 mb-1">Single Limit Cap</div>
              <div className="text-sm font-mono text-cyan-400">$50,000.00</div>
            </div>
            <div className="bg-neutral-950 p-4 rounded-lg border border-neutral-800">
              <div className="text-xs text-neutral-500 mb-1">24h Exposure Vol</div>
              <div className="text-sm font-mono text-cyan-400">${exposure.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            </div>
          </div>

          <div className="px-6 pb-6 flex gap-3">
             <button 
               onClick={handleTestIntrusion}
               className="px-4 py-2 bg-rose-950 text-rose-400 hover:bg-rose-900 border border-rose-800 rounded-lg text-sm font-bold tracking-widest uppercase transition-colors"
             >
               Test Intrusion
             </button>
             {tamperLock && (
               <button 
                 onClick={handleOverride}
                 className="px-4 py-2 bg-emerald-950 text-emerald-400 hover:bg-emerald-900 border border-emerald-800 rounded-lg text-sm font-bold tracking-widest uppercase transition-colors flex items-center gap-2"
               >
                 <Unlock className="w-4 h-4" /> Override Lock
               </button>
             )}
          </div>
        </div>

        {/* Master Rebuild Kit */}
        <div className="col-span-1 bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col">
          <div className="p-6 border-b border-neutral-800">
            <div className="flex items-center gap-3 mb-2">
              <Box className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold text-white">Master Rebuild Kit</h2>
            </div>
            <p className="text-xs text-neutral-400">Memory-mapped automated distribution manifests.</p>
          </div>
          <div className="p-6 flex-1 flex flex-col gap-4 justify-center">
             <div className="flex items-center justify-between text-sm">
               <span className="text-neutral-500">Kernel Seq</span>
               <span className="font-mono text-amber-400">{sequenceCounter}</span>
             </div>
             <div className="flex items-center justify-between text-sm">
               <span className="text-neutral-500">Capital Ceiling</span>
               <span className="font-mono text-cyan-400">$750,000.00</span>
             </div>
             <button 
               onClick={handleRebuild}
               className="mt-4 w-full py-3 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/30 rounded-lg text-sm font-bold tracking-widest uppercase transition-colors"
             >
               Execute Rebuild
             </button>
          </div>
        </div>

      </div>

      {/* High Throughput Execution bridge & Terminal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Database className="w-5 h-5 text-fuchsia-500" />
              <h3 className="font-bold text-white">High Throughput Execution Bridge</h3>
            </div>
            <span className="text-[10px] font-mono bg-fuchsia-500/10 text-fuchsia-400 px-2 py-1 rounded">ZERO-COPY RAM</span>
          </div>
          <div className="space-y-4">
             <div>
               <div className="flex justify-between text-xs text-neutral-500 mb-1"><span className="flex items-center gap-1"><Hash className="w-3 h-3"/> Mmap Buffer Size</span></div>
               <div className="h-2 w-full bg-neutral-950 rounded overflow-hidden">
                 <div className="h-full bg-fuchsia-500/50 w-2/3" />
               </div>
             </div>
             <div>
               <div className="flex justify-between text-xs text-neutral-500 mb-1"><span className="flex items-center gap-1"><Cpu className="w-3 h-3"/> Producer/Consumer Sync</span></div>
               <div className="h-2 w-full bg-neutral-950 rounded overflow-hidden">
                  <div className="h-full bg-emerald-500/50 w-full animate-pulse" />
               </div>
             </div>
             
             <div className="pt-4 border-t border-neutral-800">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-neutral-500">Current Pointer</span>
                  <span className="font-mono text-fuchsia-400 text-xs text-right">0xDEADBEEF<br/>{(sequenceCounter * 2).toString(16).toUpperCase()}</span>
                </div>
             </div>
          </div>
        </div>

        <div className="bg-black border border-neutral-800 rounded-xl overflow-hidden flex flex-col font-mono text-xs">
          <div className="bg-neutral-900 p-3 border-b border-neutral-800 flex items-center justify-between">
            <span className="text-neutral-400 font-bold flex items-center gap-2"><Terminal className="w-4 h-4"/> FIREWALL_OS</span>
            <span className="text-emerald-500 animate-pulse">● LIVE</span>
          </div>
          <div className="p-4 flex-1 text-emerald-500/80 space-y-1 overflow-y-auto max-h-48">
            {logs.length === 0 ? (
              <span className="text-neutral-600">Awaiting system events...</span>
            ) : (
              logs.map((L, i) => (
                <div key={i} className={L.includes("BREACH") || L.includes("LOCK") ? 'text-rose-400 font-bold' : L.includes("ACTION") || L.includes("REBUILD") ? 'text-cyan-400' : ''}>{L}</div>
              ))
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
