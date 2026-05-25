import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { RefreshCw, HardDrive, File as FileIcon, LogOut, CheckCircle } from 'lucide-react';
import { googleSignIn, getAccessToken, logout, initAuth } from '../lib/firebase';
import { User } from 'firebase/auth';

export function GoogleDriveVault() {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [files, setFiles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setToken(token);
        setUser(user);
        setNeedsAuth(false);
      },
      () => setNeedsAuth(true)
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!needsAuth && token) {
      fetchFiles();
    }
  }, [needsAuth, token]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Login failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setFiles([]);
  };

  const fetchFiles = async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const res = await fetch('https://www.googleapis.com/drive/v3/files?pageSize=20&fields=files(id,name,mimeType,modifiedTime,size)&orderBy=modifiedTime desc', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch files');
      const data = await res.json();
      setFiles(data.files || []);
    } catch (err) {
      console.error("Error fetching files:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (needsAuth) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[500px]">
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-10 max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 bg-cyan-950/50 border border-cyan-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <HardDrive className="w-8 h-8 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Secure Vault Uplink</h2>
            <p className="text-sm text-neutral-400">
              Connect your Google Workspace to grant Sovereign Forge access to your internal files and sensitive data deposits.
            </p>
          </div>
          
          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="w-full flex items-center justify-center gap-3 bg-white text-neutral-900 font-bold py-3 px-4 rounded-lg hover:bg-neutral-100 transition-colors"
          >
            {isLoggingIn ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5" style={{ display: "block" }}>
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                <path fill="none" d="M0 0h48v48H0z"></path>
              </svg>
            )}
            {isLoggingIn ? 'Connecting...' : 'Sign in with Google'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-5xl mx-auto flex flex-col gap-6"
    >
      {/* Header */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-cyan-950/50 border border-cyan-800 rounded-xl flex items-center justify-center">
            <HardDrive className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Sovereign Workspace <CheckCircle className="w-4 h-4 text-emerald-500" />
            </h2>
            <p className="text-sm text-neutral-400">
              Authenticated as {user?.email}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchFiles}
            className="p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg transition-colors border border-neutral-700 hover:border-neutral-600"
            title="Refresh Vault Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-rose-950 hover:text-rose-400 text-neutral-300 rounded-lg transition-colors border border-neutral-700 hover:border-rose-900"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm font-bold">Disconnect</span>
          </button>
        </div>
      </div>

      {/* Files List */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
           <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-widest">Internal Documents & Downloads</h3>
           <span className="text-xs text-neutral-500 font-mono">{files.length} records mapped</span>
        </div>
        
        {isLoading ? (
          <div className="p-12 flex justify-center items-center">
            <RefreshCw className="w-6 h-6 text-cyan-500 animate-spin" />
            <span className="ml-3 text-neutral-400 font-mono text-sm">Indexing cloud storage...</span>
          </div>
        ) : files.length === 0 ? (
          <div className="p-12 text-center text-neutral-500">
            <FileIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No documents found in the connected workspace.</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-800">
            {files.map(file => (
              <div key={file.id} className="p-4 hover:bg-neutral-800/50 transition-colors flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-neutral-800 rounded-lg flex items-center justify-center shrink-0 border border-neutral-700">
                    <FileIcon className="w-5 h-5 text-cyan-500" />
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-neutral-200 line-clamp-1">{file.name}</h4>
                    <div className="flex gap-3 text-xs text-neutral-500 mt-1 font-mono">
                      <span>{new Date(file.modifiedTime).toLocaleDateString()}</span>
                      {file.size && <span>{(parseInt(file.size) / 1024).toFixed(1)} KB</span>}
                    </div>
                  </div>
                </div>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                   <button className="text-xs px-3 py-1 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded hover:bg-cyan-900 font-bold tracking-widest uppercase">
                     Analyze Data
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
