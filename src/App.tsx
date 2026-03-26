/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MusicPlayer } from './components/MusicPlayer';
import { SnakeGame } from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-cyan-400 font-sans selection:bg-fuchsia-500/50 flex flex-col crt-flicker">
      {/* Background effects */}
      <div className="static-bg" />
      <div className="scanlines" />

      <header className="relative z-10 w-full py-8 flex justify-center items-center border-b-4 border-fuchsia-500 bg-black">
        <h1 className="text-6xl md:text-7xl font-mono font-bold tracking-widest uppercase glitch-text" data-text="SYS.SNAKE">
          SYS.SNAKE
        </h1>
      </header>

      <main className="relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 p-4 md:p-8 w-full max-w-7xl mx-auto">
        <div className="w-full lg:w-auto flex justify-center order-1 lg:order-1">
          <SnakeGame />
        </div>
        
        <div className="w-full lg:w-auto flex justify-center order-2 lg:order-2">
          <MusicPlayer />
        </div>
      </main>
      
      <footer className="relative z-10 py-4 text-center text-fuchsia-500 text-sm font-mono tracking-widest uppercase border-t-2 border-cyan-500 bg-black">
        <p className="glitch-text" data-text="END OF LINE // TERMINAL ACTIVE">END OF LINE // TERMINAL ACTIVE</p>
      </footer>
    </div>
  );
}
