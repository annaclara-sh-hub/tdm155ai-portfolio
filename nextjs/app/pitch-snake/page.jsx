'use client';

import React, { useState, useEffect, useRef } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 25;
const NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const NOTES_FREQ = {
  C: 262,
  D: 294,
  E: 330,
  F: 349,
  G: 392,
  A: 440,
  B: 494,
};

// Public domain songs (note sequences)
const SONGS = {
  twinkle: { name: 'Twinkle Twinkle Little Star', notes: 'C C G G A A G F F E E D D C' },
  mary: { name: 'Mary Had a Little Lamb', notes: 'E D C D E E E D D D E G G E D C D E E E E D D E D C' },
  bells: { name: 'Jingle Bells', notes: 'E E E E E E E G C D E F F F F F E E E E E D D E D G' },
  birthday: { name: 'Happy Birthday', notes: 'C C D C F E C C D C G F' },
};

const INSTRUMENTS = {
  piano: { name: 'Piano', oscillator: 'sine', attack: 0.005, decay: 0.2, sustain: 0.1 },
  flute: { name: 'Flute', oscillator: 'sine', attack: 0.1, decay: 0.1, sustain: 0.4 },
  bell: { name: 'Bell', oscillator: 'sine', attack: 0.01, decay: 0.5, sustain: 0.2 },
  strings: { name: 'Strings', oscillator: 'triangle', attack: 0.05, decay: 0.15, sustain: 0.3 },
  synth: { name: 'Synth', oscillator: 'square', attack: 0.01, decay: 0.1, sustain: 0.2 },
};

export default function PitchSnake() {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('menu'); // menu, playing, dead, reviving, gameOver
  const [gameMode, setGameMode] = useState('random'); // random or songs
  const [selectedSong, setSelectedSong] = useState('twinkle');
  const [instrument, setInstrument] = useState('piano');
  const [snake, setSnake] = useState([[10, 10]]);
  const [direction, setDirection] = useState([1, 0]);
  const [nextDirection, setNextDirection] = useState([1, 0]);
  const [notes, setNotes] = useState([]);
  const [score, setScore] = useState(0);
  const [revivalCorrect, setRevivalCorrect] = useState(0);
  const [currentQuizNote, setCurrentQuizNote] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [message, setMessage] = useState('');
  const audioContextRef = useRef(null);
  const gameLoopRef = useRef(null);
  const songIndexRef = useRef(0);
  const songNotesRef = useRef([]);

  // Initialize audio context
  useEffect(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
  }, []);

  // Start game
  const startGame = () => {
    setSnake([[10, 10]]);
    setDirection([1, 0]);
    setNextDirection([1, 0]);
    setNotes([]);
    setScore(0);
    setMessage('');
    songIndexRef.current = 0;

    if (gameMode === 'songs') {
      const songNotes = SONGS[selectedSong].notes.split(' ');
      songNotesRef.current = songNotes;
      spawnSongNote(0);
    }

    setGameState('playing');
  };

  // Spawn note from song
  const spawnSongNote = (index) => {
    if (index >= songNotesRef.current.length) return;
    const note = songNotesRef.current[index];
    const x = Math.floor(Math.random() * GRID_SIZE);
    const y = Math.floor(Math.random() * GRID_SIZE);
    setNotes((prev) => [...prev, { x, y, note }]);
  };

  // Spawn random notes
  useEffect(() => {
    if (gameState !== 'playing' || gameMode !== 'random') return;

    const spawnNote = () => {
      const x = Math.floor(Math.random() * GRID_SIZE);
      const y = Math.floor(Math.random() * GRID_SIZE);
      setNotes((prev) => [...prev, { x, y, note: NOTES[Math.floor(Math.random() * NOTES.length)] }]);
    };

    spawnNote();
    const interval = setInterval(spawnNote, 2000);
    return () => clearInterval(interval);
  }, [gameState, gameMode]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (gameState === 'reviving') {
        if (e.key.length === 1) {
          setUserAnswer(e.key.toUpperCase());
        } else if (e.key === 'Enter') {
          handleRevivalAnswer();
        } else if (e.key === 'Backspace') {
          setUserAnswer('');
        }
      } else if (gameState === 'playing') {
        switch (e.key) {
          case 'ArrowUp':
            setNextDirection([0, -1]);
            e.preventDefault();
            break;
          case 'ArrowDown':
            setNextDirection([0, 1]);
            e.preventDefault();
            break;
          case 'ArrowLeft':
            setNextDirection([-1, 0]);
            e.preventDefault();
            break;
          case 'ArrowRight':
            setNextDirection([1, 0]);
            e.preventDefault();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState]);

  // Play note using Web Audio API
  const playNote = (noteName) => {
    const ctx = audioContextRef.current;
    if (!ctx) return;

    const freq = NOTES_FREQ[noteName];
    const inst = INSTRUMENTS[instrument];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = inst.oscillator;
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(ctx.destination);

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);
  };

  // Start revival quiz
  const startRevival = async () => {
    setGameState('reviving');
    setRevivalCorrect(0);
    setUserAnswer('');
    setMessage('Press Enter when ready');

    setTimeout(() => {
      playNote('C');
      setMessage('Played C (reference)');

      setTimeout(() => {
        const quizNote = NOTES[Math.floor(Math.random() * NOTES.length)];
        setCurrentQuizNote(quizNote);
        playNote(quizNote);
        setMessage('What note was that? Type your answer (C-B)');
        setUserAnswer('');
      }, 800);
    }, 500);
  };

  // Handle revival answer
  const handleRevivalAnswer = () => {
    if (!currentQuizNote || userAnswer.length === 0) return;

    if (userAnswer === currentQuizNote) {
      setRevivalCorrect((prev) => {
        const newCount = prev + 1;
        if (newCount >= 3) {
          setMessage('✓ Revived! Game continues...');
          setTimeout(() => {
            setGameState('playing');
            setSnake([[10, 10]]);
            setDirection([1, 0]);
            setNextDirection([1, 0]);
            setNotes([]);
            setUserAnswer('');
            setMessage('');
          }, 1000);
          return 3;
        } else {
          setMessage(`✓ Correct! ${3 - newCount} more needed to revive`);
          setUserAnswer('');
          setTimeout(() => {
            const quizNote = NOTES[Math.floor(Math.random() * NOTES.length)];
            setCurrentQuizNote(quizNote);
            playNote('C');
            setTimeout(() => {
              playNote(quizNote);
              setMessage('What note was that?');
            }, 800);
          }, 1000);
          return newCount;
        }
      });
    } else {
      setMessage(`✗ Wrong! That was ${currentQuizNote}. Try again.`);
      setUserAnswer('');
      setRevivalCorrect(0);
      setTimeout(() => {
        const quizNote = NOTES[Math.floor(Math.random() * NOTES.length)];
        setCurrentQuizNote(quizNote);
        playNote('C');
        setTimeout(() => {
          playNote(quizNote);
          setMessage('What note was that?');
        }, 800);
      }, 1500);
    }
  };

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    gameLoopRef.current = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = [head[0] + nextDirection[0], head[1] + nextDirection[1]];

        // Check collision with walls
        if (newHead[0] < 0 || newHead[0] >= GRID_SIZE || newHead[1] < 0 || newHead[1] >= GRID_SIZE) {
          setGameState('dead');
          return prevSnake;
        }

        // Check collision with self
        if (prevSnake.some((segment) => segment[0] === newHead[0] && segment[1] === newHead[1])) {
          setGameState('dead');
          return prevSnake;
        }

        let newSnake = [newHead, ...prevSnake];
        let ateNoteThis = false;

        // Check collision with notes
        for (let note of notes) {
          if (note.x === newHead[0] && note.y === newHead[1]) {
            playNote(note.note);
            setScore((prev) => prev + 1);
            ateNoteThis = true;

            // Spawn next song note
            if (gameMode === 'songs') {
              songIndexRef.current++;
              spawnSongNote(songIndexRef.current);
            }

            break;
          }
        }

        // Remove eaten notes
        if (ateNoteThis) {
          setNotes((prevNotes) =>
            prevNotes.filter((n) => !(n.x === newHead[0] && n.y === newHead[1]))
          );
        } else {
          newSnake.pop();
        }

        setDirection(nextDirection);
        return newSnake;
      });
    }, 200);

    return () => clearInterval(gameLoopRef.current);
  }, [gameState, nextDirection, notes, gameMode]);

  // Draw game
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, GRID_SIZE * CELL_SIZE);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(GRID_SIZE * CELL_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    // Draw snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#00ff00' : '#00cc00';
      ctx.fillRect(segment[0] * CELL_SIZE + 1, segment[1] * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    });

    // Draw notes
    notes.forEach((n) => {
      ctx.fillStyle = '#ffaa00';
      ctx.beginPath();
      ctx.arc(n.x * CELL_SIZE + CELL_SIZE / 2, n.y * CELL_SIZE + CELL_SIZE / 2, CELL_SIZE / 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1a1a1a';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.note, n.x * CELL_SIZE + CELL_SIZE / 2, n.y * CELL_SIZE + CELL_SIZE / 2);
    });
  }, [snake, notes]);

  // Menu
  if (gameState === 'menu') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black p-4">
        <h1 className="text-5xl font-bold text-green-400 mb-8">Pitch Snake</h1>
        <p className="text-gray-400 mb-12 text-center max-w-md">
          Eat notes to grow. Die and revive by matching pitch.
        </p>

        <div className="bg-gray-900 border-2 border-green-400 p-8 rounded max-w-md w-full">
          <h2 className="text-2xl font-bold text-green-400 mb-6">Game Mode</h2>

          <div className="mb-6">
            <label className="block text-gray-300 mb-3">
              <input
                type="radio"
                value="random"
                checked={gameMode === 'random'}
                onChange={(e) => setGameMode(e.target.value)}
                className="mr-2"
              />
              Random Notes
            </label>
            <label className="block text-gray-300">
              <input
                type="radio"
                value="songs"
                checked={gameMode === 'songs'}
                onChange={(e) => setGameMode(e.target.value)}
                className="mr-2"
              />
              Songs (Public Domain)
            </label>
          </div>

          <div className="mb-6 text-sm text-gray-400 bg-gray-800 p-3 rounded border border-gray-700">
            {gameMode === 'random' ? (
              <p><span className="text-yellow-400 font-semibold">∞ Infinite Game:</span> Random notes spawn endlessly. Play until you hit a wall or yourself.</p>
            ) : (
              <p><span className="text-yellow-400 font-semibold">◆ Finite Game:</span> Follow the melody of a classic song. The game ends when you collect all notes in the sequence.</p>
            )}
          </div>

          {gameMode === 'songs' && (
            <div className="mb-6">
              <label className="block text-gray-300 mb-2">Select Song:</label>
              <select
                value={selectedSong}
                onChange={(e) => setSelectedSong(e.target.value)}
                className="w-full bg-gray-800 border border-green-400 text-white p-2 rounded"
              >
                {Object.entries(SONGS).map(([key, song]) => (
                  <option key={key} value={key}>
                    {song.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="mb-8">
            <label className="block text-gray-300 mb-2">Instrument:</label>
            <select
              value={instrument}
              onChange={(e) => setInstrument(e.target.value)}
              className="w-full bg-gray-800 border border-green-400 text-white p-2 rounded"
            >
              {Object.entries(INSTRUMENTS).map(([key, inst]) => (
                <option key={key} value={key}>
                  {inst.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={startGame}
            className="w-full bg-green-500 hover:bg-green-600 text-black font-bold py-3 px-6 rounded text-xl"
          >
            START GAME
          </button>
        </div>

        <div className="mt-12 text-gray-400 text-sm max-w-2xl">
          <p><strong>How to play:</strong> Use arrow keys to move. Eat notes to grow. Hit a wall or yourself to die, then answer 3 pitch questions to revive.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black p-4">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-green-400 mb-2">Pitch Snake</h1>
        <p className="text-gray-400">
          Mode: {gameMode === 'random' ? 'Random Notes' : `Song: ${SONGS[selectedSong].name}`} | Instrument: {INSTRUMENTS[instrument].name}
        </p>
        <p className="text-xl text-green-300 mt-4">Score: {score}</p>
      </div>

      <div className="mb-8 border-2 border-green-400 bg-black">
        <canvas
          ref={canvasRef}
          width={GRID_SIZE * CELL_SIZE}
          height={GRID_SIZE * CELL_SIZE}
        />
      </div>

      {gameState === 'dead' && (
        <div className="bg-gray-900 border-2 border-red-500 p-8 rounded max-w-md text-center">
          <h2 className="text-4xl font-bold text-red-400 mb-4">GAME OVER</h2>
          <p className="text-gray-300 mb-6">Final Score: {score}</p>
          <button
            onClick={startRevival}
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-8 rounded text-lg"
          >
            Revive
          </button>
        </div>
      )}

      {gameState === 'reviving' && (
        <div className="bg-gray-900 border-2 border-yellow-500 p-8 rounded max-w-md text-center">
          <h2 className="text-2xl font-bold text-yellow-400 mb-4">Revival Quiz</h2>
          <p className="text-gray-300 mb-6">{message}</p>
          {currentQuizNote && (
            <div className="mb-6">
              <div className="flex gap-2 mb-4 justify-center">
                <button
                  onClick={() => playNote('C')}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
                >
                  Middle C
                </button>
                <button
                  onClick={() => playNote(currentQuizNote)}
                  className="bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 px-4 rounded"
                >
                  Play Note
                </button>
              </div>
              <input
                autoFocus
                type="text"
                maxLength="1"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value.toUpperCase())}
                className="bg-gray-800 border-2 border-yellow-400 text-white text-center text-2xl p-4 w-24 font-bold rounded mb-4"
                placeholder="A-G"
              />
              <button
                onClick={handleRevivalAnswer}
                className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-6 rounded ml-4"
              >
                Check
              </button>
            </div>
          )}
          <p className="text-sm text-gray-400">Get 3 correct to revive</p>
        </div>
      )}

      <div className="mt-8 text-gray-400 text-sm max-w-2xl">
        <p><strong>Controls:</strong> Arrow keys to move</p>
      </div>
    </div>
  );
}
