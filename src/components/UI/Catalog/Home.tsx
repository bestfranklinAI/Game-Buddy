import React from 'react';
import { useTranslation } from 'react-i18next';
import { useStore, type GameModeId } from '../../../store/useStore';
import { GameCard } from './GameCard';

const GAMES: Array<{
  id: GameModeId;
  title: string;
  description: string;
  icon: string;
  color: string;
}> = [
  {
    id: 'apple-catcher',
    title: 'games.appleCatcher.title',
    description: 'games.appleCatcher.description',
    icon: '🍎',
    color: 'bg-red-500'
  },
  {
    id: 'arithmetic-rain',
    title: 'games.arithmeticRain.title',
    description: 'games.arithmeticRain.description',
    icon: '➕',
    color: 'bg-blue-500'
  },
  {
    id: 'bubble-popper',
    title: 'games.bubblePopper.title',
    description: 'games.bubblePopper.description',
    icon: '🫧',
    color: 'bg-purple-500'
  },
  {
    id: 'air-tracer',
    title: 'games.airTracer.title',
    description: 'games.airTracer.description',
    icon: '✍️',
    color: 'bg-green-500'
  },
  {
    id: 'counting-basket',
    title: 'games.countingBasket.title',
    description: 'games.countingBasket.description',
    icon: '🧺',
    color: 'bg-orange-500'
  }
];

export const Home: React.FC = () => {
  const { t } = useTranslation();
  const { setActiveGameId, resetGame } = useStore();

  const handleSelectGame = (id: GameModeId) => {
    setActiveGameId(id);
    resetGame();
  };

  return (
    <div className="min-h-screen bg-blue-50 p-4 md:p-8 flex flex-col items-center relative">
      <header className="text-center mb-8 md:mb-12 mt-8 md:mt-0">
        <a className="inline-block p-3 mb-2 text-blue-800 font-bold" href="./">← Math Buddy</a>
        <h1 className="text-4xl md:text-6xl font-black text-blue-600 mb-2 md:mb-4 tracking-tight">
          Math Buddy
        </h1>
        <p className="text-lg md:text-xl text-gray-600 max-w-2xl px-4">
          {t('catalog.subtitle')}
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8 w-full max-w-7xl">
        {GAMES.map((game) => (
          <GameCard
            key={game.id}
            {...game}
            onSelect={handleSelectGame}
          />
        ))}
      </div>

      <footer className="mt-12 md:mt-16 pb-8 text-gray-400 text-sm">
        © 2025 Math Buddy - {t('catalog.footer')}
      </footer>
    </div>
  );
};
