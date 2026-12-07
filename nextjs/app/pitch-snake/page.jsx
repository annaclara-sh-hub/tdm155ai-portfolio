'use client';

// The standalone Pitch Snake page. The game itself lives in a shared component so the week 11 album
// (/week-11) can run the same game inside its arcade cabinet.
import PitchSnake from '../components/pitch-snake/PitchSnake.jsx';

export default function PitchSnakePage() {
  return <PitchSnake />;
}
