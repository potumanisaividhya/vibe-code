import { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, RotateCcw, Play } from 'lucide-react';
import { motion } from 'motion/react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 120;

type Point = { x: number; y: number };

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  const directionRef = useRef(INITIAL_DIRECTION);
  const gameBoardRef = useRef<HTMLDivElement>(null);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
    gameBoardRef.current?.focus();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' || e.key === 'Escape') {
        setIsPaused(p => !p);
        return;
      }

      const { x, y } = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    if (isPaused || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

        // Check wall collision
        if (
          newHead.x < 0 || 
          newHead.x >= GRID_SIZE || 
          newHead.y < 0 || 
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(intervalId);
  }, [food, gameOver, isPaused, generateFood, highScore]);

  return (
    <div className="flex flex-col items-center">
      <div className="flex justify-between items-center w-full max-w-md mb-4 px-2">
        <div className="flex items-center gap-2 text-cyan-400 font-mono text-xl">
          <span className="text-gray-400 text-sm uppercase tracking-widest">Score</span>
          <span className="font-bold drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]">{score}</span>
        </div>
        <div className="flex items-center gap-2 text-fuchsia-400 font-mono text-xl">
          <Trophy className="w-5 h-5 drop-shadow-[0_0_5px_rgba(217,70,239,0.8)]" />
          <span className="font-bold drop-shadow-[0_0_5px_rgba(217,70,239,0.8)]">{highScore}</span>
        </div>
      </div>

      <div 
        ref={gameBoardRef}
        tabIndex={0}
        className="relative bg-black border-4 border-cyan-500 p-2 shadow-[0_0_20px_rgba(0,255,255,0.3)] focus:outline-none focus:border-fuchsia-500 focus:shadow-[0_0_30px_rgba(255,0,255,0.5)] transition-colors"
      >
        <div 
          className="grid bg-black overflow-hidden"
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
            width: 'min(85vw, 450px)',
            height: 'min(85vw, 450px)'
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some(segment => segment.x === x && segment.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div 
                key={i} 
                className={`
                  ${isHead ? 'bg-cyan-400 z-10' : ''}
                  ${isSnake && !isHead ? 'bg-cyan-600' : ''}
                  ${isFood ? 'bg-fuchsia-500 animate-pulse' : ''}
                  ${!isSnake && !isFood ? 'border-[1px] border-cyan-900/30' : ''}
                `}
              />
            );
          })}
        </div>

        {(isPaused || gameOver) && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20">
            {gameOver ? (
              <>
                <h2 className="text-5xl font-mono font-bold text-fuchsia-500 mb-2 tracking-tighter glitch-text" data-text="SYSTEM FAILURE">SYSTEM FAILURE</h2>
                <p className="text-cyan-400 font-mono mb-8 text-xl">DATA RECOVERED: {score}</p>
                <motion.button 
                  onClick={resetGame}
                  className="flex items-center gap-2 px-8 py-4 bg-cyan-500 text-black font-mono font-bold uppercase border-2 border-cyan-400 hover:bg-fuchsia-500 hover:border-fuchsia-400 hover:text-white transition-colors"
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <RotateCcw className="w-6 h-6" /> REBOOT
                </motion.button>
              </>
            ) : (
              <>
                <h2 className="text-4xl font-mono font-bold text-cyan-400 mb-8 tracking-widest glitch-text" data-text="INITIALIZE">INITIALIZE</h2>
                <motion.button 
                  onClick={() => { setIsPaused(false); gameBoardRef.current?.focus(); }}
                  className="flex items-center gap-2 px-8 py-4 bg-fuchsia-500 text-white font-mono font-bold uppercase border-2 border-fuchsia-400 hover:bg-cyan-500 hover:border-cyan-400 hover:text-black transition-colors"
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ repeat: Infinity, duration: 0.5, ease: "linear" }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Play className="w-6 h-6" /> EXECUTE
                </motion.button>
                <p className="text-cyan-600 mt-8 text-sm font-mono tracking-widest uppercase">INPUT: ARROWS // WASD</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
