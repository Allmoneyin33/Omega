import { useEffect, useState, ReactNode, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  Bot,
  Box,
  Cpu,
  CreditCard,
  DollarSign,
  Fingerprint,
  Layers,
  LayoutDashboard,
  Power,
  RefreshCw,
  Server,
  Shield,
  TerminalSquare,
  Terminal,
  Trophy,
  Users,
  Wallet,
  Zap,
  LineChart,
  TrendingDown,
  TrendingUp,
  MessageSquare,
  Send,
  Briefcase
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { time: '00:00', revenue: 1250, settlements: 50 },
  { time: '04:00', revenue: 2100, settlements: 84 },
  { time: '08:00', revenue: 1800, settlements: 72 },
  { time: '12:00', revenue: 3400, settlements: 136 },
  { time: '16:00', revenue: 4200, settlements: 168 },
  { time: '20:00', revenue: 3900, settlements: 156 },
  { time: '24:00', revenue: 5100, settlements: 204 },
];

const BOTS = [
  { id: 'AEGIS-1', type: 'Arbitrage', status: 'active', roi: '+12.4%', pairs: 'ETH/USDT' },
  { id: 'NEXUS-X', type: 'Market Maker', status: 'active', roi: '+8.1%', pairs: 'BTC/USDC' },
  { id: 'QUANT-7', type: 'HFT Sniper', status: 'idle', roi: '0.0%', pairs: 'SOL/USDT' },
  { id: 'VORTEX-4', type: 'Liquidity Provider', status: 'active', roi: '+5.6%', pairs: 'ARC/ETH' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDeploying, setIsDeploying] = useState(false);
  const [activeBots, setActiveBots] = useState(BOTS);
  const [notifications, setNotifications] = useState<{ id: number; msg: string; type: string }[]>([]);
  const [walletBalance, setWalletBalance] = useState(1452890.33);
  const [thermalState, setThermalState] = useState(42.1);
  const [omegaConfig, setOmegaConfig] = useState<any>(null);
  const [marketData, setMarketData] = useState<any[]>([]);
  const [marketAnalysis, setMarketAnalysis] = useState<Record<string, { loading: boolean, result?: string, error?: string }>>({});
  const [isPairingBuddies, setIsPairingBuddies] = useState(false);

  const handleAnalyzeMarket = async (market: any) => {
    setMarketAnalysis(prev => ({ ...prev, [market.id]: { loading: true } }));
    try {
      const response = await fetch('/api/agent/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pair: market.pair,
          price: market.price,
          context: `24h Change: ${market.change24h}%, Volume: ${market.volume}, Trend: ${market.trend}`
        })
      });
      const data = await response.json();
      setMarketAnalysis(prev => ({ ...prev, [market.id]: { loading: false, result: data.analysis, error: data.error } }));
    } catch (err: any) {
       setMarketAnalysis(prev => ({ ...prev, [market.id]: { loading: false, error: err.message } }));
    }
  };

  const handleSendMessage = async (e?: any) => {
    if (e) e.preventDefault();
    if (!currentChatInput.trim() || isChatLoading) return;

    const userMessage = currentChatInput.trim();
    const newMessages: {role: 'user'|'model', content: string}[] = [...chatMessages, { role: 'user', content: userMessage }];
    setChatMessages(newMessages);
    setCurrentChatInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: newMessages,
          context: {
             walletBalance,
             thermalState,
             nodes: omegaConfig?.runtime?.swarmNodes?.length || Math.floor(Math.random() * 5) + 1,
             live: omegaConfig?.runtime?.liveProduction,
             bots: activeBots.length,
             botsActive: activeBots.map((b: any) => ({id: b.id, pair: b.pair, type: b.type}))
          }
        })
      });
      const data = await response.json();
      
      setChatMessages([...newMessages, { role: 'model', content: data.response }]);
      
      // Look for autonomous strategy deployment trigger keyword from AI
      if (data.response && (data.response.includes('Deploying') || data.response.includes('Initiated') || data.response.includes('Initialized') || data.response.includes('Deployed') || data.response.includes('EXECUTING'))) {
          // If the AI confirms deployment, let's artificially trigger one based on context.
          if (userMessage.toLowerCase().includes('btc')) {
              handleAutoDeployStrategy('BTC/USDT');
          } else if (userMessage.toLowerCase().includes('eth')) {
              handleAutoDeployStrategy('ETH/USDT');
          } else if (userMessage.toLowerCase().includes('sol')) {
              handleAutoDeployStrategy('SOL/USDT');
          } else if (userMessage.toLowerCase().includes('arc')) {
              handleAutoDeployStrategy('ARC/USDC');
          } else if (userMessage.toLowerCase().includes('rob') || userMessage.toLowerCase().includes('prediction')) {
              handleAutoDeployStrategy('RH:BTC-EVENTS');
          } else {
             // General auto deploy
             handleAutoDeployStrategy();
          }
      }
    } catch (err: any) {
      setChatMessages([...newMessages, { role: 'model', content: `[SYSTEM_ERROR]: ${err.message}` }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleKrakenCommand = (e: any) => {
    e.preventDefault();
    if (!krakenInput.trim()) return;
    
    const cmd = krakenInput.trim();
    const newOutput = [...krakenOutput, `root@ghostchain:~# ${cmd}`];
    
    let response = '';
    const args = cmd.toLowerCase().split(' ');
    
    if (args[0] === 'help') {
       response = 'Available commands: \n  balance - Fetch spot balances\n  status - Check API connection\n  deploy <pair> - Launch surge.xyz high-frequency agent\n  buy <pair> <amount> - Execute market buy\n  sell <pair> <amount> - Execute market sell\n  clear - Clear terminal';
    } else if (args[0] === 'balance') {
       response = 'USD: 142,501.22\nBTC: 4.1023\nETH: 145.02\nARC: 125,000.00';
    } else if (args[0] === 'status') {
       response = 'Kraken API: ONLINE | Latency: 42ms | WebSockets: CONNECTED';
    } else if (args[0] === 'clear') {
       setKrakenOutput([]);
       setKrakenInput('');
       return;
    } else if (args[0] === 'deploy' && args[1]) {
       response = `[surge.xyz] Booting high-frequency agent for ${args[1]}...\nDone. Tracking ID: SURGE-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
       handleAutoDeployStrategy(args[1].toUpperCase());
    } else if ((args[0] === 'buy' || args[0] === 'sell') && args[1] && args[2]) {
       response = `Submitting ${args[0].toUpperCase()} order for ${args[2]} units of ${args[1].toUpperCase()}...\nOrder filled. Execution price: MARKET.`;
    } else {
       response = `bash: ${args[0]}: command not found`;
    }

    setKrakenOutput([...newOutput, ...response.split('\n')]);
    setKrakenInput('');
  };

  const handleAutoDeployStrategy = (pair?: string) => {
     setIsDeploying(true);
     addNotification('Autonomous protocol received. Executing...', 'info');
     setTimeout(() => {
        const id = `AUTO-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        const newBot = {
          id,
          name: `${pair ? pair.split('/')[0] : 'OMEGA'} Auto-Agent`,
          status: 'ACTIVE',
          type: pair?.includes('RH:') ? 'Prediction Market' : 'Hunter-Seeker',
          investment: Math.floor(Math.random() * 10000) + 1000,
          roi: '0.0%',
          pairs: pair || 'MULTI/CROSS'
        };
        setActiveBots(prev => [newBot, ...prev]);
        setIsDeploying(false);
        if (pair?.includes('RH:')) {
           fetch('/api/robinhood/trade', {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ marketId: 'BTC_UP_100K', prediction: 'YES', amount: newBot.investment })
           }).then(res => res.json()).then(data => {
               console.log("Robinhood auto prediction placed:", data);
               addNotification(`Robinhood auto prediction placed: $${data.stake} on ${data.marketId}`, `info`);
           }).catch(console.error);
        }
        addNotification(`Autonomous Agent ${id} deployed successfully.`, 'success');
     }, 1500);
  };
  
  const [chatMessages, setChatMessages] = useState<{role: 'user'|'model', content: string}[]>([
    { role: 'model', content: "GhostChain Omega Systems Online. All multi-signature vaults secured. Awaiting commands..." }
  ]);
  const [currentChatInput, setCurrentChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const [paperTrades, setPaperTrades] = useState<any[]>([]);
  const [paperBalance, setPaperBalance] = useState(100000.0);
  const [krakenOutput, setKrakenOutput] = useState<string[]>(['GhostChain Omega ~ Kraken CLI Bridge v1.2', 'Connected to surge.xyz secure gateway.', 'Type "help" for a list of commands.']);
  const [krakenInput, setKrakenInput] = useState('');
  
  useEffect(() => {
    const el = document.getElementById('kraken-terminal-output');
    if (el) el.scrollTop = el.scrollHeight;
  }, [krakenOutput, activeTab]);

  const [buddySystems, setBuddySystems] = useState([
    {
      id: 'TANDEM-ALPHA',
      status: 'active',
      theme: 'cyan',
      engine: { title: 'Execution Engine', name: 'NEXUS-X', stat1: 'Volume: $42k/hr', stat2: 'Wins: 94.2%', icon: 'bot' },
      guardian: { title: 'System Guardian', name: 'AEGIS-1', stat1: 'Thermal State', stat2: 'Vetoes: 0 (24h)', icon: 'shield' },
      synergy: 'Sentinel mitigates drawdown while Arbiter aggressively harvests spread.'
    },
    {
      id: 'YIELD-SIGMA',
      status: 'syncing',
      theme: 'purple',
      engine: { title: 'Yield Optimizer', name: 'VORTEX-4', stat1: 'Target APR: 14.5%', stat2: 'Pools: WBTC/ETH', icon: 'activity' },
      guardian: { title: 'Escrow Treasury', name: 'VAULT-NODE', stat1: 'Liquidity Lock: $120k', stat2: 'Yield: Auto-Reinvest', icon: 'wallet' },
      synergy: 'Vault provides secure collateral for Vortex\'s high-frequency swaps.'
    }
  ]);
  const [newBotConfig, setNewBotConfig] = useState({
    type: 'Arbitrage',
    pair: 'ETH/USDT',
    investment: 5000
  });

  const addNotification = (msg: string, type: 'info' | 'success' | 'alert' = 'info') => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 5000);
  };

  const handleEstablishPairing = () => {
    if (isPairingBuddies) return;
    setIsPairingBuddies(true);
    addNotification('Initiating Swarm Pairing Protocol...', 'info');
    
    const newId = `TANDEM-${Math.floor(Math.random() * 9000) + 1000}`;
    
    const newBuddy = {
        id: newId,
        status: 'syncing',
        theme: 'amber',
        engine: { title: 'Execution Engine', name: 'QUANT-7', stat1: 'Volume: $0/hr', stat2: 'Wins: 0%', icon: 'bot' },
        guardian: { title: 'System Guardian', name: 'AEGIS-2', stat1: 'Thermal State', stat2: 'Vetoes: 0 (24h)', icon: 'shield' },
        synergy: 'Synchronizing neural link and allocating shared collateral...'
    };

    setBuddySystems(prev => [newBuddy, ...prev]);

    setTimeout(() => {
        setBuddySystems(prev => prev.map(b => b.id === newId ? {
            ...b,
            status: 'active',
            engine: { ...b.engine, stat1: 'Volume: $12k/hr', stat2: 'Wins: 89.1%' },
            synergy: 'Synchronicity achieved. Escrow constraints mapped directly to high-frequency thresholds.'
        } : b));
        setIsPairingBuddies(false);
        addNotification(`Swarm pairing ${newId} established successfully.`, 'success');
    }, 4500);
  };

  const handleDeploySquad = () => {
    if (isDeploying) return;
    setIsDeploying(true);
    addNotification('Initializing GhostChain Omega deploy sequence...', 'info');
    
    setTimeout(() => {
      addNotification('Provisioning containerized services on Arc network...', 'info');
    }, 1500);

    setTimeout(() => {
      addNotification('Lab-Genie error-recovery loops verified (latency < 25ms)', 'success');
    }, 3000);

    setTimeout(() => {
      const newBot = {
        id: `PHANTOM-${Math.floor(Math.random() * 1000)}`,
        type: newBotConfig.type,
        status: 'active',
        roi: '0.0%',
        pairs: newBotConfig.pair
      };

      if (newBotConfig.type === 'Prediction Market') {
        fetch('/api/robinhood/trade', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ marketId: 'BTC_UP_100K', prediction: 'YES', amount: newBotConfig.investment })
        }).then(res => res.json()).then(data => {
            console.log("Robinhood Prediction Placed:", data);
            addNotification(`Robinhood prediction placed: $${data.stake} on ${data.marketId}`, `info`);
        }).catch(err => {
            console.error("Failed to place prediction", err);
        });
      }

      setActiveBots([newBot, ...activeBots]);
      setIsDeploying(false);
      addNotification(`Bot squad ${newBot.id} deployed successfully.`, 'success');
      
      // Deduct via backend
      fetch('/api/vault/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: -newBotConfig.investment })
      })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then(data => {
        setWalletBalance(data.vaultBalance);
      }).catch(err => {
        if (err.name !== 'TypeError') {
           console.error("Failed to fetch vault update:", err);
        }
      });
    }, 4500);
  };

  useEffect(() => {
    // Initial fetch
    const fetchStatus = async () => {
      try {
        const [statusRes, configRes, marketsRes] = await Promise.all([
          fetch('/api/status'),
          fetch('/api/config'),
          fetch('/api/markets')
        ]);
        
        if (!statusRes.ok) throw new Error(`HTTP error! status: ${statusRes.status}`);
        if (!configRes.ok) throw new Error(`HTTP error! status: ${configRes.status}`);
        if (!marketsRes.ok) throw new Error(`HTTP error! status: ${marketsRes.status}`);
        
        const data = await statusRes.json();
        const configData = await configRes.json();
        const marketsData = await marketsRes.json();
        
        setWalletBalance(data.vault);
        setThermalState(data.thermalState);
        setOmegaConfig(configData);
        setMarketData(marketsData);
      } catch (err: any) {
        if (err.name === 'TypeError') return;
        console.error("Failed to fetch GhostChain status/config/markets", err);
      }
    };
    fetchStatus();

    const interval = setInterval(() => {
      fetch('/api/heartbeat')
        .then(res => {
          if (!res.ok) throw new Error(`Status ${res.status}`);
          return res.json();
        })
        .then(data => {
          setWalletBalance(data.vault);
          setThermalState(data.thermalState);
          
          if (data.vetoTriggered) {
             addNotification('THERMAL VETO ENGAGED: Safety limits exceeded.', 'alert');
          }
        })
        .catch(err => {
           if (err.name !== 'TypeError') console.error(err);
        });
        
      fetch('/api/markets')
        .then(res => res.json())
        .then(data => setMarketData(data))
        .catch(err => {
           if (err.name !== 'TypeError') console.error(err);
        });

      // Simulate micro-settlement events via backend
      if (Math.random() > 0.7) {
        const increment = Math.random() * 25;
        fetch('/api/vault/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: increment })
        }).catch(err => {
           if (err.name !== 'TypeError') console.error("Failed to fetch vault update:", err);
        });
        if (Math.random() > 0.8) {
           addNotification('Micro-settlement event: +$25 revenue increment processed (FCM)', 'success');
        }
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-300 font-mono selection:bg-cyan-900 selection:text-cyan-100 flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-neutral-800/50 bg-neutral-900/30 backdrop-blur-xl flex flex-col z-20">
        <div className="p-6 border-b border-neutral-800/50 flex items-center gap-3">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800">
            <Fingerprint className="w-5 h-5 text-cyan-400" />
            <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-lg animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-widest text-cyan-50">SAFE<span className="text-cyan-500">FI</span></h1>
            <p className="text-[10px] text-neutral-500 tracking-widest">ALLMONEYIN33 LLC</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 relative z-50">
          <NavItem active={activeTab === 'dashboard'} icon={<LayoutDashboard />} label="Omega Dashboard" description="View the current status, revenue generation, and active clones." onClick={() => setActiveTab('dashboard')} />
          <NavItem active={activeTab === 'markets'} icon={<LineChart />} label="Live Markets" description="Real-time cryptocurrency price indices and volume via exchange APIs." onClick={() => setActiveTab('markets')} />
          <NavItem active={activeTab === 'factory'} icon={<Bot />} label="Bot Factory" description="Configure and deploy new autonomous trading agents." onClick={() => setActiveTab('factory')} />
          <NavItem active={activeTab === 'buddy'} icon={<Layers />} label="Buddy Systems" description="Manage tandem systems mapping execution bots with guardian sentinels." onClick={() => setActiveTab('buddy')} />
          <NavItem active={activeTab === 'squads'} icon={<Users />} label="SQUADS Integration" description="Solana smart accounts (Multisig) for autonomous agent teams." onClick={() => setActiveTab('squads')} />
          <NavItem active={activeTab === 'chat'} icon={<MessageSquare />} label="Autonomous AI Chat" description="Command GhostChain Omega via natural language to deploy strategies." onClick={() => setActiveTab('chat')} />
          <NavItem active={activeTab === 'paper'} icon={<Briefcase />} label="Paper Trading" description="Simulated execution strategies in a risk-free environment." onClick={() => setActiveTab('paper')} />
          <NavItem active={activeTab === 'kraken'} icon={<Terminal />} label="Kraken CLI" description="Advanced headless execution environment for Kraken exchange." onClick={() => setActiveTab('kraken')} />
          <NavItem active={activeTab === 'pitch'} icon={<Trophy />} label="AI Olympics Pitch" description="Lablab.ai Hackathon presentation and judging criteria." onClick={() => setActiveTab('pitch')} />
          <NavItem active={activeTab === 'escrow'} icon={<Shield />} label="Smart Escrow" description="Manage secure cross-chain treasury and liquidity locks." onClick={() => setActiveTab('escrow')} />
          <NavItem active={activeTab === 'labgenie'} icon={<Activity />} label="Lab-Genie Ops" description="Monitor failovers, API latency, and thermal state." onClick={() => setActiveTab('labgenie')} />
          <NavItem active={activeTab === 'terminal'} icon={<TerminalSquare />} label="State Engine Log" description="View raw event streams from the GhostChain cluster." onClick={() => setActiveTab('terminal')} />
        </nav>

        <div className="p-4 border-t border-neutral-800/50">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
            <span>System Status</span>
            <span className="text-emerald-400 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online</span>
          </div>
          <div className="space-y-1">
            <StatusRow label="Uptime" value="99.999%" />
            <StatusRow label="Arc Network" value="Synced" />
            <StatusRow label="Latency" value="14ms" active />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-950 to-neutral-950">
        
        {/* Top Header */}
        <header className="h-16 border-b border-neutral-800/50 flex items-center justify-between px-8 bg-neutral-950/50 backdrop-blur-sm z-10">
          <div className="flex items-center gap-4 text-sm text-neutral-400">
            <span className="flex items-center gap-2 px-3 py-1 bg-neutral-900 border border-neutral-800 rounded-md">
              <Server className="w-4 h-4 text-cyan-500" />
              {omegaConfig?.identity?.codename || "GHOST"} Cluster
            </span>
            <span className="px-3 py-1 bg-emerald-950/30 text-emerald-400 border border-emerald-900/50 rounded-full text-xs flex items-center gap-2">
              <Zap className="w-3 h-3" />
              {omegaConfig?.security?.authMode || 'SYNCING'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] text-neutral-500 uppercase tracking-widest">Cross-Chain Treasury</p>
              <p className="text-sm font-bold text-neutral-200">${walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <button 
              onClick={handleDeploySquad}
              disabled={isDeploying}
              className={`flex items-center gap-2 px-4 py-2 rounded-md font-bold text-sm transition-all duration-300 ${isDeploying ? 'bg-cyan-950 text-cyan-700 cursor-not-allowed border border-cyan-900' : 'bg-cyan-500 hover:bg-cyan-400 text-neutral-950 shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] border border-cyan-400'}`}
            >
              {isDeploying ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Power className="w-4 h-4" />}
              {isDeploying ? 'Deploying...' : 'DEPLOY SQUAD'}
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 z-0 relative">
          
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6 max-w-7xl mx-auto"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard 
                    title="Total Treasury Vault" 
                    value={`$${walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} 
                    icon={<Wallet className="w-5 h-5 text-purple-400" />} 
                    trend="+2.4% (24h)" 
                    trendUp={true}
                  />
                  <StatCard 
                    title="Active Clones" 
                    value={activeBots.filter(b => b.status === 'active').length.toString()} 
                    icon={<Bot className="w-5 h-5 text-cyan-400" />} 
                    subvalue={`Total deployed: ${activeBots.length}`}
                  />
                  <StatCard 
                    title="24h Micro-Settlements" 
                    value="18,432" 
                    icon={<Layers className="w-5 h-5 text-emerald-400" />} 
                    trend="+$460.80 Avg/hr"
                    trendUp={true}
                  />
                  <StatCard 
                    title="Lab-Genie Failovers" 
                    value="0" 
                    icon={<Shield className="w-5 h-5 text-rose-400" />} 
                    subvalue={`Thermal Core: ${thermalState?.toFixed(1)}°C`}
                    trend={thermalState > 50 ? 'WARNING' : 'STABLE'}
                    trendUp={thermalState <= 50}
                  />
                </div>

                {/* Main Chart */}
                <div className="bg-neutral-900/50 border border-neutral-800/60 rounded-xl p-6 backdrop-blur-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-neutral-200">Revenue Generation (Micro-Settlements)</h2>
                    <div className="flex gap-2">
                       <span className="flex items-center gap-1 text-xs text-neutral-400"><span className="w-2 h-2 rounded-full bg-cyan-500"></span> Total Revenue</span>
                    </div>
                  </div>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                        <XAxis dataKey="time" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '8px', color: '#d4d4d4' }}
                          itemStyle={{ color: '#06b6d4' }}
                        />
                        <Area type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Active Bots Table */}
                <div className="bg-neutral-900/50 border border-neutral-800/60 rounded-xl overflow-hidden backdrop-blur-sm">
                  <div className="p-6 border-b border-neutral-800/60 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-neutral-200 flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-cyan-500" />
                      Active Clone Bot Assets
                    </h2>
                    <button className="text-xs text-cyan-400 hover:text-cyan-300">View All Matrix</button>
                  </div>
                  <div className="w-full">
                    <table className="w-full text-left text-sm text-neutral-400">
                      <thead className="bg-neutral-950/50 text-neutral-500 font-medium border-b border-neutral-800/60">
                        <tr>
                          <th className="px-6 py-4">Bot ID</th>
                          <th className="px-6 py-4">Strategy</th>
                          <th className="px-6 py-4">Target Pairs</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4 text-right">Net ROI</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800/60">
                        {activeBots.map((bot) => (
                          <tr key={bot.id} className="hover:bg-neutral-800/30 transition-colors">
                            <td className="px-6 py-4 font-medium text-neutral-200">{bot.id}</td>
                            <td className="px-6 py-4">{bot.type}</td>
                            <td className="px-6 py-4"><span className="px-2 py-1 bg-neutral-800 rounded-md text-xs">{bot.pairs}</span></td>
                            <td className="px-6 py-4">
                              <span className={`flex items-center gap-2 text-xs ${bot.status === 'active' ? 'text-emerald-400' : 'text-amber-400'}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${bot.status === 'active' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                                {bot.status.toUpperCase()}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right font-mono text-emerald-400">{bot.roi}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'factory' && (
              <motion.div 
                key="factory"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-4xl mx-auto flex flex-col h-full"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 relative flex items-center justify-center shrink-0">
                    <div className="absolute inset-0 border-2 border-cyan-500 rounded-full animate-[spin_4s_linear_infinite]" />
                    <div className="absolute inset-2 border-2 border-dashed border-cyan-400/50 rounded-full animate-[spin_3s_linear_infinite_reverse]" />
                    <Bot className="w-6 h-6 text-cyan-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Clone Bot Factory</h2>
                    <p className="text-neutral-400 text-sm mt-1">
                      Initialize autonomous trading agents in isolated containerized services.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="md:col-span-2 bg-neutral-900/50 border border-neutral-800/60 rounded-xl p-6 backdrop-blur-sm">
                    <h3 className="text-lg font-bold text-neutral-200 mb-6 flex items-center gap-2">
                       <LayoutDashboard className="w-4 h-4 text-cyan-500" />
                       Agent Configuration
                    </h3>
                    
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-neutral-400 block">Strategy Type</label>
                          <select 
                            name="type"
                            value={newBotConfig.type}
                            onChange={(e) => setNewBotConfig(prev => ({ ...prev, type: e.target.value }))}
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2.5 text-sm text-neutral-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono"
                          >
                            <option value="Arbitrage">Arbitrage (Low Risk)</option>
                            <option value="Market Maker">Market Maker (Medium Risk)</option>
                            <option value="HFT Sniper">HFT Sniper (High Risk)</option>
                            <option value="Liquidity Provider">Liquidity Provider (Passive)</option>
                            <option value="Hunter-Seeker">Hunter-Seeker (Adaptive)</option>
                            <option value="Prediction Market">Prediction Market (Robinhood Crypto)</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-medium text-neutral-400 block">Trading Pair</label>
                          <select 
                            name="pair"
                            value={newBotConfig.pair}
                            onChange={(e) => setNewBotConfig(prev => ({ ...prev, pair: e.target.value }))}
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2.5 text-sm text-neutral-200 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono"
                          >
                            <option value="ETH/USDT">ETH/USDT</option>
                            <option value="BTC/USDC">BTC/USDC</option>
                            <option value="SOL/USDT">SOL/USDT</option>
                            <option value="ARC/ETH">ARC/ETH</option>
                            <option value="MULTI/CROSS">MULTI/CROSS</option>
                            <option value="RH:BTC-EVENTS">RH:BTC-EVENTS (Robinhood Prediction)</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-medium text-neutral-400 block flex items-center justify-between">
                          <span>Initial Investment (Smart Escrow)</span>
                          <span className="text-cyan-400">${newBotConfig.investment.toLocaleString()}</span>
                        </label>
                        <input 
                          type="range" 
                          name="investment"
                          min="1000" 
                          max="50000" 
                          step="500"
                          value={newBotConfig.investment}
                          onChange={(e) => setNewBotConfig(prev => ({ ...prev, investment: Number(e.target.value) }))}
                          className="w-full accent-cyan-500"
                        />
                        <div className="flex justify-between text-[10px] text-neutral-500 font-mono">
                          <span>$1,000</span>
                          <span>$50,000</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-neutral-900/50 border border-neutral-800/60 rounded-xl p-6 backdrop-blur-sm h-full flex flex-col text-sm">
                      <h3 className="font-bold text-neutral-200 mb-4 flex items-center gap-2">
                         <TerminalSquare className="w-4 h-4 text-cyan-500" />
                         Resource Allocation
                      </h3>
                      <div className="space-y-3 flex-1 text-xs text-neutral-400">
                        <div className="flex justify-between items-center py-1 border-b border-neutral-800/50">
                          <span>Compute Units</span>
                          <span className="text-neutral-200">2.4 GHz (Dedicated)</span>
                        </div>
                        <div className="flex justify-between items-center py-1 border-b border-neutral-800/50">
                          <span>Memory</span>
                          <span className="text-neutral-200">4 GB RAM</span>
                        </div>
                        <div className="flex justify-between items-center py-1 border-b border-neutral-800/50">
                          <span>Network Tier</span>
                          <span className="text-neutral-200">Ultra-Low Latency</span>
                        </div>
                        <div className="flex justify-between items-center py-1 border-b border-neutral-800/50">
                          <span>Est. API Calls/min</span>
                          <span className="text-emerald-400 font-mono">~1,500</span>
                        </div>
                      </div>
                      
                      <button 
                        onClick={handleDeploySquad}
                        disabled={isDeploying || walletBalance < newBotConfig.investment}
                        className={`w-full mt-6 py-3 rounded-lg font-bold uppercase tracking-widest text-sm transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-neutral-900 ${
                          isDeploying || walletBalance < newBotConfig.investment
                            ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed border border-neutral-700' 
                            : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/50 hover:bg-cyan-500 hover:text-black shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                        }`}
                      >
                        {isDeploying ? 'Provisioning...' : walletBalance < newBotConfig.investment ? 'Insufficient Funds' : 'Deploy Agent'}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Buddy Systems View */}
            {activeTab === 'buddy' && (
              <motion.div 
                key="buddy"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-7xl mx-auto space-y-6"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      <Layers className="text-cyan-400 w-7 h-7" />
                      Swarm Buddy Systems
                    </h2>
                    <p className="text-neutral-400 text-sm mt-1">
                      Adaptive agent coordination. Pairing execution bots with guardian sentinels for fault-tolerant micro-settlements.
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button className="px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-sm text-neutral-300 hover:bg-neutral-800 transition-colors flex items-center gap-2">
                      <RefreshCw className="w-4 h-4" /> Sync Neural Link
                    </button>
                    <button 
                      onClick={handleEstablishPairing}
                      disabled={isPairingBuddies}
                      className={`px-4 py-2 rounded-lg text-sm transition-all font-bold tracking-wider flex items-center gap-2 ${
                        isPairingBuddies 
                          ? 'bg-cyan-500/5 text-cyan-400/50 border border-cyan-900/30 cursor-not-allowed' 
                          : 'bg-cyan-500/10 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500 hover:text-neutral-950 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                      }`}
                    >
                      <Box className={`w-4 h-4 ${isPairingBuddies ? 'animate-bounce' : ''}`} /> 
                      {isPairingBuddies ? 'PAIRING IN PROGRESS...' : 'ESTABLISH PAIRING'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {buddySystems.map((buddy) => {
                    const themeColors = {
                      cyan: {
                        bg: 'bg-cyan-500/10',
                        text: 'text-cyan-400',
                        border: 'border-cyan-900/50',
                        badgeText: 'text-cyan-400'
                      },
                      purple: {
                        bg: 'bg-purple-500/10',
                        text: 'text-purple-400',
                        border: 'border-purple-900/50',
                        badgeText: 'text-purple-400'
                      },
                      amber: {
                        bg: 'bg-amber-500/10',
                        text: 'text-amber-400',
                        border: 'border-amber-900/50',
                        badgeText: 'text-amber-400'
                      }
                    }[buddy.theme] || {
                      bg: 'bg-cyan-500/10',
                      text: 'text-cyan-400',
                      border: 'border-cyan-900/50',
                      badgeText: 'text-cyan-400'
                    };

                    const getIcon = (name: string, className: string) => {
                      switch (name) {
                        case 'bot': return <Bot className={className} />;
                        case 'shield': return <Shield className={className} />;
                        case 'activity': return <Activity className={className} />;
                        case 'wallet': return <Wallet className={className} />;
                        default: return <Activity className={className} />;
                      }
                    };

                    return (
                      <div key={buddy.id} className="bg-neutral-900/40 border border-neutral-800/80 rounded-xl p-6 relative overflow-hidden">
                        <div className={`absolute top-0 right-0 w-32 h-32 ${themeColors.bg} blur-3xl -mr-10 -mt-10 rounded-full`} />
                        <div className="flex items-start justify-between mb-6 relative">
                          <div className="flex items-center gap-3 text-sm">
                            <span className={`px-3 py-1 bg-neutral-900 border border-neutral-800 rounded-full flex items-center gap-2 ${buddy.status === 'active' ? 'text-emerald-400' : 'text-cyan-400'}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${buddy.status === 'active' ? 'bg-emerald-400' : 'bg-cyan-400'} animate-pulse`} /> 
                              {buddy.status === 'active' ? 'Active Swarm' : 'Synchronizing'}
                            </span>
                            <span className="text-neutral-500 font-mono">{buddy.id}</span>
                          </div>
                          <div className="flex -space-x-2">
                            <div className={`w-8 h-8 rounded-full border border-neutral-800 bg-neutral-950 flex items-center justify-center z-10 ${themeColors.text}`}>
                              {getIcon(buddy.engine.icon, 'w-4 h-4')}
                            </div>
                            <div className="w-8 h-8 rounded-full border border-neutral-800 bg-neutral-950 flex items-center justify-center text-neutral-400 z-0">
                              {getIcon(buddy.guardian.icon, 'w-4 h-4')}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-4 items-stretch mb-6">
                          <div className="flex-1 bg-neutral-950/50 rounded-lg p-4 border border-neutral-800/50">
                            <p className="text-[10px] uppercase tracking-widest text-neutral-500 mb-1">{buddy.engine.title}</p>
                            <p className={`font-bold ${themeColors.text} font-mono`}>{buddy.engine.name}</p>
                            <p className="text-xs text-neutral-400 mt-2">{buddy.engine.stat1}</p>
                            <p className="text-xs text-neutral-400">{buddy.engine.stat2}</p>
                          </div>
                          <div className="flex flex-col items-center justify-center text-neutral-600">
                            <div className="w-full h-px bg-neutral-800" />
                            <Activity className={`w-5 h-5 my-1 ${themeColors.text} opacity-50 animate-pulse`} />
                            <div className="w-full h-px bg-neutral-800" />
                          </div>
                          <div className="flex-1 bg-neutral-950/50 rounded-lg p-4 border border-neutral-800/50">
                            <p className="text-[10px] uppercase tracking-widest text-neutral-500 mb-1">{buddy.guardian.title}</p>
                            <p className="font-bold text-neutral-300 font-mono">{buddy.guardian.name}</p>
                            <p className="text-xs text-neutral-400 mt-2">
                              {buddy.guardian.stat1 === 'Thermal State' ? `Thermal State: ${thermalState?.toFixed(1)}°C` : buddy.guardian.stat1}
                            </p>
                            <p className="text-xs text-neutral-400">{buddy.guardian.stat2}</p>
                          </div>
                        </div>
                        
                        <p className="text-xs text-neutral-500 italic flex items-center gap-2">
                          <Zap className="w-3 h-3" />
                          {buddy.synergy}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Live Markets View */}
            {activeTab === 'markets' && (
              <motion.div 
                key="markets"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-6xl mx-auto space-y-6"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      <LineChart className="text-cyan-400 w-7 h-7" />
                      Live Markets
                    </h2>
                    <p className="text-neutral-400 text-sm mt-1">
                      Real-time indices executing over Kraken, Coinbase, and Robinhood.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {marketData.length > 0 ? marketData.map((market) => (
                    <div key={market.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 hover:border-cyan-500/50 transition-colors group">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 bg-neutral-950 border border-neutral-800 rounded-lg flex items-center justify-center ${market.trend === 'up' ? 'text-emerald-400' : 'text-rose-400'} group-hover:bg-neutral-800 transition-colors`}>
                            {market.trend === 'up' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                          </div>
                          <div>
                            <h4 className="text-white font-bold font-mono">{market.pair}</h4>
                            <p className="text-xs text-neutral-500">Vol: {market.volume}</p>
                          </div>
                        </div>
                        <span className={`px-2 py-1 rounded text-[10px] uppercase font-bold tracking-wider ${market.trend === 'up' ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-900' : 'bg-rose-950/50 text-rose-400 border border-rose-900'}`}>
                          {market.change24h > 0 ? '+' : ''}{market.change24h.toFixed(1)}%
                        </span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="bg-neutral-950 rounded p-3 border border-neutral-800 flex justify-between items-center">
                          <div>
                            <p className="text-[10px] text-neutral-500 uppercase tracking-widest mb-1">Current Price</p>
                            <p className={`font-mono text-xl font-bold ${market.trend === 'up' ? 'text-emerald-300' : 'text-rose-300'}`}>
                              ${market.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                          </div>
                          <button 
                            onClick={() => handleAnalyzeMarket(market)}
                            disabled={marketAnalysis[market.id]?.loading}
                            className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 w-9 h-9 rounded flex items-center justify-center transition-colors disabled:opacity-50"
                            title="Run Agent Analysis"
                          >
                            {marketAnalysis[market.id]?.loading ? (
                              <Activity className="w-4 h-4 animate-pulse" />
                            ) : (
                              <Zap className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        {marketAnalysis[market.id]?.result && (
                          <div className="bg-cyan-950/30 border border-cyan-900/50 rounded p-3 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-1 opacity-20"><Zap className="w-8 h-8 text-cyan-500" /></div>
                            <p className="text-[10px] text-cyan-500 uppercase tracking-widest mb-1 font-bold">GhostChain Omega Oracle</p>
                            <p className="text-sm font-mono text-cyan-50 tracking-tight leading-relaxed">{marketAnalysis[market.id].result}</p>
                          </div>
                        )}
                        {marketAnalysis[market.id]?.error && (
                          <div className="bg-rose-950/30 border border-rose-900/50 rounded p-3">
                            <p className="text-xs text-rose-400 font-mono">{marketAnalysis[market.id].error}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )) : (
                     <div className="col-span-full py-12 flex flex-col items-center justify-center text-neutral-500 gap-4">
                       <Activity className="w-8 h-8 animate-pulse text-cyan-500/50" />
                       <p className="tracking-widest uppercase text-sm">Synchronizing Market Data...</p>
                     </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* SQUADS Integration View */}
            {activeTab === 'squads' && (
              <motion.div 
                key="squads"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-6xl mx-auto space-y-6"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      <Users className="text-purple-400 w-7 h-7" />
                      SQUADS Integration
                    </h2>
                    <p className="text-neutral-400 text-sm mt-1">
                      Solana Smart Accounts (Multisig). Securely manage cross-chain deployments and treasury thresholds for autonomous agent teams.
                    </p>
                  </div>
                  <button className="px-4 py-2 bg-purple-500/10 border border-purple-500/30 rounded-lg text-sm text-purple-400 hover:bg-purple-500 hover:text-white transition-colors flex items-center gap-2">
                    <Shield className="w-4 h-4" /> CREATE NEW SQUAD
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Global Squads State */}
                  <div className="lg:col-span-1 space-y-6">
                    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
                       <h3 className="text-sm font-bold text-neutral-400 mb-4 tracking-widest uppercase">Protocol Overview</h3>
                       <div className="space-y-4">
                         <div>
                           <p className="text-xs text-neutral-500 mb-1">Total Vault Value Locked (TVL)</p>
                           <p className="text-2xl font-mono text-purple-400">${(walletBalance * 0.85).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                         </div>
                         <div>
                           <p className="text-xs text-neutral-500 mb-1">Active Squads</p>
                           <p className="text-lg font-mono text-white">4</p>
                         </div>
                         <div>
                           <p className="text-xs text-neutral-500 mb-1">Network</p>
                           <div className="flex items-center gap-2 text-sm text-white bg-neutral-950 px-3 py-1.5 rounded-lg border border-neutral-800 w-fit mt-1">
                             <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                             Solana Mainnet-Beta
                           </div>
                         </div>
                       </div>
                    </div>
                  </div>

                  {/* Active Squads List */}
                  <div className="lg:col-span-2 grid gap-4 grid-cols-1 sm:grid-cols-2">
                    {/* Squad 1 */}
                    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 hover:border-purple-500/50 transition-colors group cursor-pointer">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-neutral-950 border border-neutral-800 rounded-lg flex items-center justify-center text-purple-400 group-hover:bg-purple-500/10 transition-colors">
                            <Bot className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-white font-bold font-mono">ALPHA-SWARM</h4>
                            <p className="text-xs text-neutral-500">2/3 Multisig Threshold</p>
                          </div>
                        </div>
                        <span className="px-2 py-1 bg-emerald-950/50 text-emerald-400 border border-emerald-900 rounded text-[10px] uppercase font-bold tracking-wider relative overflow-hidden">
                          <span className="relative z-10 w-full">Synced</span>
                           <span className="absolute inset-0 bg-emerald-500/20 blur-sm"></span>
                        </span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="bg-neutral-950 rounded p-3 border border-neutral-800">
                          <p className="text-[10px] text-neutral-500 uppercase tracking-widest mb-1">Treasury Allocated</p>
                          <p className="font-mono text-purple-300 text-sm">$150,000.00 USDC</p>
                        </div>
                        <div className="bg-neutral-950 rounded p-3 border border-neutral-800">
                          <p className="text-[10px] text-neutral-500 uppercase tracking-widest mb-1">Recent Execution</p>
                          <p className="font-mono text-emerald-400 text-sm flex items-center gap-2">
                            <Activity className="w-3 h-3" />
                            Approving Market Trade...
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Squad 2 */}
                    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 hover:border-orange-500/50 transition-colors group cursor-pointer">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-neutral-950 border border-neutral-800 rounded-lg flex items-center justify-center text-orange-400 group-hover:bg-orange-500/10 transition-colors">
                            <Layers className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-white font-bold font-mono">RISK-ARBITRAGE</h4>
                            <p className="text-xs text-neutral-500">3/4 Multisig Threshold</p>
                          </div>
                        </div>
                        <span className="px-2 py-1 bg-neutral-950 text-orange-400 border border-orange-900/50 rounded text-[10px] uppercase font-bold tracking-wider">
                          Pending Sig
                        </span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="bg-neutral-950 rounded p-3 border border-neutral-800">
                          <p className="text-[10px] text-neutral-500 uppercase tracking-widest mb-1">Treasury Allocated</p>
                          <p className="font-mono text-orange-300 text-sm">$325,000.00 USDC</p>
                        </div>
                        <div className="bg-neutral-950 border-l-2 border-orange-500 rounded p-3 bg-gradient-to-r from-orange-500/5 to-transparent">
                          <p className="text-[10px] text-orange-200 uppercase tracking-widest mb-1">Action Required</p>
                          <p className="font-mono text-orange-400 text-xs">Execute Solana HFT Node</p>
                          <button className="mt-2 w-full text-[10px] bg-orange-500/20 text-orange-300 py-1 rounded border border-orange-500/30 hover:bg-orange-500/40">Sign Transaction (2/4)</button>
                        </div>
                      </div>
                    </div>

                    {/* Squad 3 */}
                    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 hover:border-cyan-500/50 transition-colors group cursor-pointer">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-neutral-950 border border-neutral-800 rounded-lg flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/10 transition-colors">
                            <Shield className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-white font-bold font-mono">YIELD-GUARDIAN</h4>
                            <p className="text-xs text-neutral-500">1/2 Multisig Threshold</p>
                          </div>
                        </div>
                        <span className="px-2 py-1 bg-emerald-950/50 text-emerald-400 border border-emerald-900 rounded text-[10px] uppercase font-bold tracking-wider">
                          Synced
                        </span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="bg-neutral-950 rounded p-3 border border-neutral-800">
                          <p className="text-[10px] text-neutral-500 uppercase tracking-widest mb-1">Treasury Allocated</p>
                          <p className="font-mono text-cyan-300 text-sm">$80,000.00 USDC</p>
                        </div>
                        <div className="bg-neutral-950 rounded p-3 border border-neutral-800">
                          <p className="text-[10px] text-neutral-500 uppercase tracking-widest mb-1">Recent Execution</p>
                          <p className="font-mono text-emerald-400 text-sm flex items-center gap-2">
                            <Activity className="w-3 h-3" />
                            Yield Allocation
                          </p>
                        </div>
                      </div>
                    </div>

                     {/* New Squad Template */}
                    <div className="bg-neutral-900/30 border border-neutral-800 border-dashed rounded-xl p-5 flex flex-col items-center justify-center hover:bg-neutral-900/50 hover:border-neutral-700 transition-colors cursor-pointer min-h-[220px]">
                      <div className="w-12 h-12 bg-neutral-950 border border-neutral-800 rounded-full flex items-center justify-center text-neutral-500 mb-3">
                        <Box className="w-5 h-5" />
                      </div>
                      <p className="font-bold text-neutral-400 font-mono">Deploy SQUAD</p>
                      <p className="text-xs text-neutral-600 mt-1 max-w-[200px] text-center">Initialize a new secure smart account on Solana</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Autonomous AI Chat View */}
            {activeTab === 'chat' && (
              <motion.div 
                key="chat"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)]"
              >
                <div className="flex items-center justify-between mb-4 shrink-0">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      <MessageSquare className="text-cyan-400 w-7 h-7" />
                      Autonomous Terminal
                    </h2>
                    <p className="text-neutral-400 text-sm mt-1">
                      Give natural language commands to deploy strategies, query thermal state, and audit vault.
                    </p>
                  </div>
                </div>

                <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col">
                  {/* Chat message listing */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {chatMessages.map((msg, idx) => (
                      <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg p-3 ${msg.role === 'user' ? 'bg-cyan-500/20 border border-cyan-500/30 text-cyan-50' : 'bg-neutral-950 border border-neutral-800 text-neutral-300'}`}>
                          {msg.role === 'model' && (
                            <div className="flex items-center gap-2 mb-1">
                              <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
                              <span className="text-[10px] text-cyan-500 uppercase font-bold tracking-widest">GhostChain Omega</span>
                            </div>
                          )}
                          <p className="whitespace-pre-wrap font-mono text-sm leading-relaxed">{msg.content}</p>
                        </div>
                      </div>
                    ))}
                    {isChatLoading && (
                      <div className="flex justify-start">
                        <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-3 text-neutral-500 flex items-center gap-2">
                          <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" style={{ animationDelay: '200ms' }}></div>
                          <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" style={{ animationDelay: '400ms' }}></div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Input area */}
                  <div className="p-3 bg-neutral-950 border-t border-neutral-800">
                    <form onSubmit={handleSendMessage} className="flex gap-2 relative">
                      <input 
                        type="text" 
                        value={currentChatInput}
                        onChange={(e) => setCurrentChatInput(e.target.value)}
                        placeholder="Command Omega (e.g. 'Deploy an autonomous strategy for BTC')" 
                        className="flex-1 bg-neutral-900 border border-neutral-800 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500/50 transition-colors font-mono text-sm"
                        disabled={isChatLoading}
                      />
                      <button 
                        type="submit" 
                        disabled={!currentChatInput.trim() || isChatLoading}
                        className="px-4 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/30 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </form>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Paper Trading View */}
            {activeTab === 'paper' && (
              <motion.div 
                key="paper"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-6xl mx-auto space-y-6"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      <Briefcase className="text-cyan-400 w-7 h-7" />
                      Interactive Paper Trading
                    </h2>
                    <p className="text-neutral-400 text-sm mt-1">
                      Simulate autonomous trading strategies in a risk-free environment.
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-neutral-500 uppercase tracking-widest mb-1">Simulated Balance</p>
                    <p className="text-2xl font-mono text-emerald-400 font-bold">${paperBalance.toLocaleString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-6">
                    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4">Market Execution Setup</h3>
                      {/* Form for manual execution or strategy deployment */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-neutral-500 uppercase mb-2">Asset Pair</label>
                          <select className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-cyan-500">
                            <option value="BTC/USDT">BTC/USDT</option>
                            <option value="ETH/USDT">ETH/USDT</option>
                            <option value="SOL/USDT">SOL/USDT</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-neutral-500 uppercase mb-2">Order Type</label>
                          <select className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-cyan-500">
                            <option value="MARKET">Market</option>
                            <option value="LIMIT">Limit</option>
                            <option value="TWAP">TWAP (Agentic)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-neutral-500 uppercase mb-2">Amount (USD)</label>
                          <input type="number" defaultValue={5000} className="w-full bg-neutral-950 border border-neutral-800 rounded px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-cyan-500" />
                        </div>
                        <div className="flex items-end">
                          <button 
                            onClick={() => {
                              setPaperBalance(prev => prev - 5000);
                              setPaperTrades(prev => [{
                                id: `PT-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
                                pair: 'BTC/USDT',
                                type: 'MARKET',
                                side: 'BUY',
                                amount: 5000,
                                status: 'FILLED',
                                time: new Date().toLocaleTimeString()
                              }, ...prev]);
                              addNotification('Simulated order executed successfully.', 'success');
                            }}
                            className="w-full bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/50 rounded px-4 py-2 font-bold uppercase text-sm tracking-wider transition-colors"
                          >
                            Execute Trade
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4">Paper Trade Ledger</h3>
                      {paperTrades.length === 0 ? (
                        <div className="text-center py-8 text-neutral-500 font-mono text-sm border border-neutral-800 border-dashed rounded bg-neutral-950/50">
                          No simulated trades recorded yet.
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-80 overflow-y-auto">
                          {paperTrades.map(trade => (
                            <div key={trade.id} className="flex items-center justify-between bg-neutral-950 border border-neutral-800 rounded p-3">
                              <div className="flex items-center gap-4">
                                <div className="text-xs text-neutral-500 font-mono">{trade.time}</div>
                                <div className="font-bold text-white">{trade.pair}</div>
                                <div className="text-xs px-2 py-1 bg-neutral-800 rounded text-neutral-300 font-mono">{trade.type}</div>
                              </div>
                              <div className="flex items-center gap-6">
                                <div className="text-right">
                                  <div className="text-[10px] text-neutral-500 uppercase tracking-widest">Amount</div>
                                  <div className="font-mono text-emerald-400">${trade.amount.toLocaleString()}</div>
                                </div>
                                <div className="text-right">
                                  <div className="text-[10px] text-neutral-500 uppercase tracking-widest">Status</div>
                                  <div className="text-cyan-400 font-bold text-sm">{trade.status}</div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
                      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-purple-400" />
                        Agentic Signals
                      </h3>
                      <div className="space-y-4">
                        <div className="bg-purple-950/20 border border-purple-900/50 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-white font-bold text-sm">Alpha-Go Signal</span>
                            <span className="text-xs text-purple-400 border border-purple-900 bg-purple-950 rounded px-2 py-0.5">High Confidence</span>
                          </div>
                          <p className="text-xs text-neutral-400 mb-3">Strong buy pressure detected on SOL/USDT order book. AI recommends short-term long.</p>
                          <button 
                            onClick={() => {
                              setPaperBalance(prev => prev - 15000);
                              setPaperTrades(prev => [{
                                id: `PT-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
                                pair: 'SOL/USDT',
                                type: 'TWAP',
                                side: 'BUY',
                                amount: 15000,
                                status: 'EXECUTING',
                                time: new Date().toLocaleTimeString()
                              }, ...prev]);
                              addNotification('Deploying autonomous paper trade...', 'info');
                            }}
                            className="w-full bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 border border-purple-500/50 rounded py-1.5 text-xs font-bold uppercase tracking-wider transition-colors"
                          >
                            Auto-Deploy Simulation
                          </button>
                        </div>
                        
                        <div className="bg-orange-950/20 border border-orange-900/50 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-white font-bold text-sm">Risk Guard</span>
                            <span className="text-xs text-orange-400 border border-orange-900 bg-orange-950 rounded px-2 py-0.5">Warning</span>
                          </div>
                          <p className="text-xs text-neutral-400 mb-3">High volatility predicted for BTC/USDT. Consider hedging current long positions.</p>
                          <button 
                            onClick={() => {
                              setPaperBalance(prev => prev + 45000);
                              setPaperTrades(prev => [{
                                id: `PT-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
                                pair: 'ETH/BTC',
                                type: 'HEDGE',
                                side: 'BUY',
                                amount: 45000,
                                status: 'FILLED',
                                time: new Date().toLocaleTimeString()
                              }, ...prev]);
                              addNotification('Executing hedge strategy (Simulated)...', 'info');
                            }}
                            className="w-full bg-orange-500/20 hover:bg-orange-500/30 text-orange-400 border border-orange-500/50 rounded py-1.5 text-xs font-bold uppercase tracking-wider transition-colors"
                          >
                            Execute Hedge
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Kraken CLI View */}
            {activeTab === 'kraken' && (
              <motion.div 
                key="kraken"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)]"
              >
                <div className="flex items-center justify-between mb-4 shrink-0">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      <Terminal className="text-cyan-400 w-7 h-7" />
                      Kraken CLI Engine
                    </h2>
                    <p className="text-neutral-400 text-sm mt-1">
                      Direct headless REST/WebSocket connection to Kraken API surge.xyz
                    </p>
                  </div>
                </div>

                <div className="flex-1 bg-black border border-neutral-800 rounded-xl overflow-hidden flex flex-col font-mono shadow-[0_0_15px_rgba(6,182,212,0.15)]">
                  <div className="bg-neutral-900 border-b border-neutral-800 px-4 py-2 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <div className="text-xs text-neutral-500 ml-4">root@surge.xyz:~</div>
                  </div>
                  
                  {/* CLI output area */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-1 text-sm text-cyan-400" id="kraken-terminal-output">
                    {krakenOutput.map((line, idx) => (
                      <div key={idx} className={line.startsWith('root@') ? 'text-neutral-300 mt-2' : ''}>
                        {line}
                      </div>
                    ))}
                  </div>

                  {/* Input area */}
                  <div className="p-2 border-t border-neutral-800 bg-black flex items-center">
                    <span className="text-neutral-300 mr-2 ml-2">root@ghostchain:~#</span>
                    <form onSubmit={handleKrakenCommand} className="flex-1">
                      <input 
                        type="text" 
                        value={krakenInput}
                        onChange={(e) => setKrakenInput(e.target.value)}
                        className="w-full bg-transparent text-cyan-400 outline-none font-mono"
                        autoFocus
                        spellCheck="false"
                        autoComplete="off"
                      />
                    </form>
                  </div>
                </div>
              </motion.div>
            )}

            {/* AI Olympics Pitch View */}
            {activeTab === 'pitch' && (
              <motion.div 
                key="pitch"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-5xl mx-auto space-y-8 pb-12"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-white flex items-center gap-3 mb-2">
                      <Trophy className="text-amber-400 w-8 h-8" />
                      Lablab.ai AI Olympics Edge
                    </h2>
                    <p className="text-neutral-400 text-lg">
                      GhostChain Omega aligns exactly with high-value AI agent criteria.
                    </p>
                  </div>
                  <div className="px-4 py-2 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-lg">
                     <p className="text-xs text-amber-500 font-bold uppercase tracking-widest">Contest Ready</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Criterion 1: Innovation */}
                  <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 hover:border-cyan-500/30 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400">
                        <Zap className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-bold text-white">1. Degree of Innovation</h3>
                    </div>
                    <p className="text-neutral-400 text-sm leading-relaxed mb-4">
                      Instead of a simple chatbot, GhostChain introduces the <span className="text-cyan-400 font-mono">Tandem Agent System</span> (Sentinel + Execution layer) for institutional DeFi. SafeFi leverages real-time state machine isolation where AI controls non-custodial logic natively without exposing keys.
                    </p>
                  </div>

                  {/* Criterion 2: Technical Complexity */}
                  <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 hover:border-purple-500/30 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                        <Server className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-bold text-white">2. Technical Execution</h3>
                    </div>
                    <p className="text-neutral-400 text-sm leading-relaxed mb-4">
                      Real-time Node.js execution engine, bridging Google Gemini 3.1 Flash for cognitive reasoning, Kraken API via secure WebSockets for liquidity tracking, and a React-based autonomous command terminal pushing sub-50ms deterministic trades.
                    </p>
                  </div>

                  {/* Criterion 3: Business Potential */}
                  <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 hover:border-emerald-500/30 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                        <LineChart className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-bold text-white">3. Business Utility</h3>
                    </div>
                    <p className="text-neutral-400 text-sm leading-relaxed mb-4">
                      Institutional capital is trapped due to slow human multisig procedures in volatile markets. SafeFi unlocks B2B treasury management by generating revenue via $25 micro-settlements (FCM pipeline) every time the GhostChain system auto-executes high-ROI hedges.
                    </p>
                  </div>

                  {/* Criterion 4: Usability & UX */}
                  <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 hover:border-rose-500/30 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-rose-500/10 rounded-lg text-rose-400">
                        <LayoutDashboard className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-bold text-white">4. User Experience</h3>
                    </div>
                    <p className="text-neutral-400 text-sm leading-relaxed mb-4">
                      Cyber-financial command interface providing low-friction configuration of complex bots. We distill advanced math (TWAP limits, Thermal state monitoring, Risk layering) into a natural language NLP console and clean 'Buddy System' visuals.
                    </p>
                  </div>
                </div>

                <div className="mt-8 bg-black border border-neutral-800 border-dashed rounded-xl p-8 text-center relative overflow-hidden group hover:border-cyan-500/50 transition-colors">
                   <div className="absolute inset-0 bg-gradient-to-t from-cyan-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                   <Activity className="w-12 h-12 text-neutral-700 mx-auto mb-4 group-hover:text-cyan-500 transition-colors" />
                   <h3 className="text-2xl font-bold text-white mb-2 relative z-10">Olympic Level AI Agent</h3>
                   <p className="text-neutral-400 max-w-2xl mx-auto relative z-10">
                     ALLMONEYIN33 LLC presents a self-healing AI ecosystem that manages its own cross-chain treasury on the Arc network, ensuring 100% uptime for decentralized financial agents. 
                   </p>
                </div>
              </motion.div>
            )}

            {/* Smart Escrow View */}
            {activeTab === 'escrow' && (
              <motion.div 
                key="escrow"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-4xl mx-auto space-y-6"
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                      <Shield className="text-emerald-400 w-7 h-7" />
                      Smart Escrow Treasury
                    </h2>
                    <p className="text-neutral-400 text-sm mt-1">
                      Manage cross-chain liquidity and vault balances. Insert funds to simulate micro-settlements.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Paper Money Insertion Demo */}
                  <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
                    <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                      <Wallet className="w-5 h-5 text-emerald-400" />
                      Vault Deposit (Demo Mode)
                    </h3>
                    <p className="text-sm text-neutral-400 mb-6">
                      Simulate inserting paper money into the secure GhostChain Escrow. The system will process instant micro-settlements in real-time.
                    </p>
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-3">
                        {[100, 500, 1000].map(amount => (
                          <button 
                            key={amount}
                            onClick={() => {
                              addNotification(`Processing $${amount} physical deposit...`, 'info');
                              fetch('/api/vault/update', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ amount })
                              })
                              .then(res => res.json())
                              .then(data => {
                                setWalletBalance(data.vaultBalance);
                                addNotification(`+$${amount} instant income cleared. Vault updated.`, 'success');
                              })
                              .catch(err => {
                                if (err.name !== 'TypeError') {
                                   console.error("Deposit failed", err);
                                   addNotification('Deposit routing failed.', 'alert');
                                }
                              });
                            }}
                            className="py-3 px-4 bg-emerald-950/30 border border-emerald-900/50 rounded-lg hover:bg-emerald-900/50 hover:border-emerald-500/50 transition-all text-emerald-400 font-bold flex flex-col items-center justify-center gap-1 group"
                          >
                            <span className="text-lg group-hover:scale-110 transition-transform">${amount}</span>
                            <span className="text-[10px] uppercase tracking-widest opacity-60">Insert</span>
                          </button>
                        ))}
                      </div>
                      <div className="mt-4 p-4 bg-neutral-950 rounded-lg border border-neutral-800">
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500 text-sm font-mono">LIVE VAULT BALANCE</span>
                          <span className="text-xl font-bold font-mono text-white">
                            ${walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Yield Engine Real-World Status */}
                   <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full" />
                    <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2 relative">
                      <Activity className="w-5 h-5 text-purple-400" />
                      Yield Optimization Engine
                    </h3>
                    <p className="text-sm text-neutral-400 mb-6 relative">
                      The liquidity bridge constantly evaluates {omegaConfig?.liquidityBridge?.targetPools?.join(' & ')} pools for maximum yield.
                    </p>
                    
                    <div className="space-y-4 relative">
                       <div className="flex items-center justify-between p-4 bg-purple-950/20 border border-purple-900/30 rounded-lg">
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-purple-400/70 mb-1">Current Target APR</p>
                            <p className="text-2xl font-bold text-purple-400 font-mono">
                              {(omegaConfig?.liquidityBridge?.strategy?.minAPR * 100).toFixed(1) || '12.0'}%
                            </p>
                          </div>
                          <Activity className="w-8 h-8 text-purple-500/30 animate-pulse" />
                       </div>
                       
                       <button
                         onClick={() => {
                           addNotification('Checking optimal yield paths via API...', 'info');
                           fetch('/api/yield')
                             .then(res => res.json())
                             .then(data => {
                               addNotification(`Yield target found: ${data.pool} at ${(data.apr * 100).toFixed(1)}%`, 'success');
                             })
                             .catch(err => {
                               if (err.name !== 'TypeError') {
                                 console.error(err);
                                 addNotification('Yield fetch failed.', 'alert');
                               }
                             });
                         }}
                         className="w-full py-3 bg-neutral-950 border border-neutral-800 hover:border-purple-500/50 hover:bg-neutral-900 rounded-lg transition-colors text-sm font-medium text-neutral-300"
                       >
                         Evaluate Current Yield Paths
                       </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Other tabs placeholder */}
            {(activeTab === 'labgenie' || activeTab === 'terminal') && (
              <motion.div 
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-4xl mx-auto flex flex-col items-center justify-center h-[70vh] text-center opacity-50"
              >
                <LockIcon className="w-16 h-16 text-neutral-600 mb-6" />
                <h2 className="text-2xl font-bold text-neutral-400 mb-2">Module Offline / In Development</h2>
                <p className="text-neutral-500">The {activeTab} subsystem is currently syncing state.</p>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Notifications Overlay */}
        <div className="absolute bottom-6 right-6 flex flex-col gap-3 z-50 pointer-events-none">
          <AnimatePresence>
            {notifications.map((notif) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: 50, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
                className={`pointer-events-auto px-4 py-3 rounded-lg border shadow-xl flex items-center gap-3 ${
                  notif.type === 'success' ? 'bg-emerald-950/80 border-emerald-900/50 text-emerald-400' :
                  notif.type === 'alert' ? 'bg-rose-950/80 border-rose-900/50 text-rose-400' :
                  'bg-neutral-900/90 border-neutral-800 text-cyan-400 backdrop-blur-md'
                }`}
              >
                {notif.type === 'success' ? <Box className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                <p className="text-sm font-mono">{notif.msg}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// Subcomponents

function NavItem({ active, icon, label, description, onClick }: { active: boolean, icon: ReactNode, label: string, description?: string, onClick: () => void }) {
  const [isHovered, setIsHovered] = useState(false);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (!description) return;
    
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    
    hoverTimeoutRef.current = setTimeout(() => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(description);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    }, 600);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <div 
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button 
        onClick={onClick}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium ${
          active 
            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
            : 'text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200 border border-transparent'
        }`}
      >
        <span className={`${active ? 'text-cyan-400' : 'text-neutral-500'}`}>
          {icon}
        </span>
        {label}
        {active && (
          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#06b6d4]"></span>
        )}
      </button>
      
      {isHovered && description && (
        <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 w-48 bg-neutral-900 border border-cyan-900/50 text-cyan-50 text-xs p-3 rounded shadow-xl z-50 pointer-events-none animate-in fade-in zoom-in-95 duration-200">
          <div className="absolute top-1/2 -translate-y-1/2 -left-1.5 w-3 h-3 bg-neutral-900 border-l border-b border-cyan-900/50 rotate-45"></div>
          <span className="relative z-10 flex items-start gap-2 leading-relaxed">
            <Activity className="w-3.5 h-3.5 text-cyan-400 mt-0.5 shrink-0 animate-pulse" />
            {description}
          </span>
        </div>
      )}
    </div>
  );
}

function StatusRow({ label, value, active }: { label: string, value: string, active?: boolean }) {
  return (
    <div className="flex items-center justify-between text-xs py-1">
      <span className="text-neutral-500">{label}</span>
      <span className={`font-mono ${active ? 'text-cyan-400' : 'text-neutral-400'}`}>{value}</span>
    </div>
  )
}

function StatCard({ title, value, icon, subvalue, trend, trendUp }: any) {
  return (
    <div className="bg-neutral-900/50 border border-neutral-800/60 rounded-xl p-5 backdrop-blur-sm relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-2 -translate-y-2 group-hover:scale-110 transition-transform duration-500">
        {icon}
      </div>
      <div className="flex items-center gap-3 mb-4 text-neutral-400">
        <div className="p-2 bg-neutral-950 rounded-lg border border-neutral-800">
          {icon}
        </div>
        <h3 className="text-sm font-medium">{title}</h3>
      </div>
      <div className="mb-1">
        <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
      </div>
      {(subvalue || trend) && (
        <div className="text-xs font-mono flex items-center gap-2 mt-2 pt-2 border-t border-neutral-800/50">
          {trend && (
            <span className={`${trendUp ? 'text-emerald-400' : 'text-rose-400'}`}>
              {trend}
            </span>
          )}
          {subvalue && <span className="text-neutral-500">{subvalue}</span>}
        </div>
      )}
    </div>
  )
}

function LockIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  )
}

