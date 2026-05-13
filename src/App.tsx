import React, { useEffect, useState } from "react";
import { useGame } from "./hooks/useGame";
import { Game3D } from "./components/Game3D";
import { musicManager } from "./game/music";
import { motion, AnimatePresence } from "motion/react";
import { Trophy, Users, Shield, Zap, Crosshair, Settings, SkipForward, Music } from "lucide-react";

export default function App() {
  const game = useGame();
  const [joined, setJoined] = useState(false);
  const [name, setName] = useState("");
  const [team, setTeam] = useState("CYAN");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [volume, setVolume] = useState(musicManager.getVolume());
  const [currentTrack, setCurrentTrack] = useState(musicManager.currentTrackName);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      game.join(name, team);
      setJoined(true);
      musicManager.playRandom();
    }
  };

  useEffect(() => {
    if (joined) {
      const interval = setInterval(() => {
        setCurrentTrack(musicManager.currentTrackName);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [joined]);

  const handleNextTrack = () => {
    musicManager.next();
    setCurrentTrack(musicManager.currentTrackName);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    musicManager.setVolume(val);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-cyan-500/30 overflow-hidden">
      <AnimatePresence mode="wait">
        {!joined ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="flex items-center justify-center min-h-screen p-4"
          >
            <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
              <div className="text-center mb-8">
                <motion.div
                  animate={{ 
                    textShadow: ["0 0 10px #0ff", "0 0 20px #f0f", "0 0 10px #0ff"],
                  }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="text-5xl font-black tracking-tighter uppercase mb-2 italic"
                >
                  Neon Tag 3D
                </motion.div>
                <p className="text-white/50 text-sm tracking-widest uppercase">First Person Arena</p>
              </div>

              <form onSubmit={handleJoin} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-2">Codename</label>
                  <input
                    type="text"
                    required
                    maxLength={15}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all text-lg"
                    placeholder="ENTER PILOT ID"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-4">Choose Faction</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setTeam("CYAN")}
                      className={`relative p-4 rounded-xl border-2 transition-all group overflow-hidden ${
                        team === "CYAN" ? "border-cyan-500 bg-cyan-500/10" : "border-white/5 bg-white/5 hover:border-white/20"
                      }`}
                    >
                      <div className="relative z-10">
                        <Shield className={`w-6 h-6 mb-2 ${team === "CYAN" ? "text-cyan-400" : "text-white/30"}`} />
                        <span className="block font-bold">CYAN</span>
                      </div>
                      {team === "CYAN" && <motion.div layoutId="glow" className="absolute inset-0 bg-cyan-500/20 blur-xl" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTeam("MAGENTA")}
                      className={`relative p-4 rounded-xl border-2 transition-all group overflow-hidden ${
                        team === "MAGENTA" ? "border-magenta-500 bg-magenta-500/10" : "border-white/5 bg-white/5 hover:border-white/20"
                      }`}
                    >
                      <div className="relative z-10">
                        <Zap className={`w-6 h-6 mb-2 ${team === "MAGENTA" ? "text-magenta-400" : "text-white/30"}`} />
                        <span className="block font-bold">MAGENTA</span>
                      </div>
                      {team === "MAGENTA" && <motion.div layoutId="glow" className="absolute inset-0 bg-magenta-500/20 blur-xl" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-white text-black font-black py-4 rounded-xl uppercase tracking-widest hover:bg-cyan-400 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                >
                  Enter Arena
                </button>
              </form>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-screen h-screen relative"
          >
            {/* 3D Scene */}
            <Game3D game={game} />

            {/* Crosshair */}
            <div className="fixed inset-0 pointer-events-none flex items-center justify-center">
              <Crosshair className="w-8 h-8 text-white/50 stroke-[1.5]" />
            </div>

            {/* HUD */}
            <div className="fixed top-8 left-8 p-4 bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 flex items-center gap-6">
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-yellow-400/10 rounded-lg">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Score</span>
                    <span className="font-mono text-2xl font-black">{game.me?.score || 0}</span>
                 </div>
              </div>
              <div className="h-10 w-px bg-white/10" />
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-cyan-400/10 rounded-lg">
                    <Users className="w-5 h-5 text-cyan-400" />
                 </div>
                 <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Active</span>
                    <span className="font-mono text-xl font-bold">{Object.keys(game.players).length}</span>
                 </div>
              </div>
            </div>

            {/* Controls Overlay (Bottom Center) */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex gap-4 px-6 py-3 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full">
               <div className="flex items-center gap-2 text-xs font-bold text-white/50">
                  <span className="px-2 py-1 bg-white/10 rounded uppercase">WASD</span>
                  <span>MOVE</span>
               </div>
               <div className="w-px h-4 bg-white/10 self-center" />
               <div className="flex items-center gap-2 text-xs font-bold text-white/50">
                  <span className="px-2 py-1 bg-white/10 rounded uppercase">CLICK</span>
                  <span>TAG</span>
               </div>
               <div className="w-px h-4 bg-white/10 self-center" />
               <div className="flex items-center gap-2 text-xs font-bold text-white/50">
                  <span className="px-2 py-1 bg-white/10 rounded uppercase">ESC</span>
                  <span>FREE MOUSE</span>
               </div>
            </div>

            {/* Settings Overlay */}
            <AnimatePresence>
              {settingsOpen && (
                <motion.div
                  initial={{ opacity: 0, x: 100 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 100 }}
                  className="fixed top-24 right-8 w-80 bg-black/80 backdrop-blur-2xl border border-white/10 rounded-2xl p-6 shadow-2xl z-50"
                >
                   <div className="flex items-center gap-2 mb-6 text-white/40 uppercase tracking-[0.2em] font-black text-[10px]">
                      <Settings className="w-3 h-3" />
                      <span>System Settings</span>
                   </div>

                   <div className="space-y-8">
                     {/* Music Section */}
                     <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Music className="w-4 h-4 text-cyan-400" />
                                <span className="text-xs font-bold uppercase tracking-wider">Audio Interface</span>
                            </div>
                        </div>
                        
                        <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                            <div className="flex justify-between items-center mb-1">
                                <div className="text-[10px] text-white/30 uppercase tracking-widest">Now Playing</div>
                                <button 
                                    onClick={() => musicManager.refresh().then(() => setCurrentTrack(musicManager.currentTrackName))}
                                    className="text-[10px] text-cyan-400 hover:text-cyan-300 font-bold uppercase"
                                >
                                    Refresh Lib
                                </button>
                            </div>
                            <div className="text-sm font-mono text-cyan-400 truncate mb-4">
                                {currentTrack || "No track active"}
                            </div>
                            
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => musicManager.toggleMute()}
                                    className="flex-1 bg-white/10 hover:bg-white/20 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                                >
                                    <Zap className="w-4 h-4" />
                                    <span className="text-[10px] font-bold uppercase">Mute</span>
                                </button>
                                <button 
                                    onClick={handleNextTrack}
                                    className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                                >
                                    <SkipForward className="w-4 h-4" />
                                    <span className="text-[10px] font-black uppercase">Next</span>
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Master Volume</span>
                                <span className="text-[10px] font-mono text-cyan-400">{Math.round(volume * 100)}%</span>
                            </div>
                            <input 
                                type="range" 
                                min="0" 
                                max="1" 
                                step="0.01" 
                                value={volume}
                                onChange={handleVolumeChange}
                                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                            />
                        </div>
                     </div>

                     <div className="h-px bg-white/10" />

                     <button 
                        onClick={() => setSettingsOpen(false)}
                        className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                     >
                        Close Menu
                     </button>
                   </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Settings Trigger */}
            <button 
                onClick={() => setSettingsOpen(!settingsOpen)}
                className={`fixed top-8 right-8 p-3 rounded-xl transition-all border ${
                    settingsOpen ? "bg-cyan-500 border-cyan-400 text-black" : "bg-white/5 hover:bg-white/10 border-white/5 text-white/50"
                }`}
            >
                <Settings className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
