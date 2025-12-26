import React from 'react';
import { useTranslation } from 'react-i18next';
import { type GameModeId } from '../../../store/useStore';

interface GameCardProps {
  id: GameModeId;
  title: string;
  description: string;
  icon: string;
  color: string;
  onSelect: (id: GameModeId) => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  id,
  title,
  description,
  icon,
  color,
  onSelect
}) => {
  const { t } = useTranslation();

  return (
    <button
      onClick={() => onSelect(id)}
      className="group relative flex flex-col items-center p-4 md:p-6 bg-white rounded-3xl shadow-xl transition-all hover:scale-105 hover:shadow-2xl active:scale-95 overflow-hidden"
    >
      {/* Background Accent */}
      <div 
        className={`absolute top-0 left-0 w-full h-2 ${color}`}
      />
      
      {/* Icon Container */}
      <div className={`w-20 h-20 md:w-24 md:h-24 mb-4 flex items-center justify-center rounded-2xl text-4xl md:text-5xl transition-transform group-hover:rotate-12`}>
        {icon}
      </div>

      {/* Content */}
      <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-2">
        {t(title)}
      </h3>
      <p className="text-gray-500 text-center text-xs md:text-sm leading-relaxed">
        {t(description)}
      </p>

      {/* Play Badge */}
      <div className="mt-4 md:mt-6 px-6 py-2 bg-blue-500 text-white rounded-full font-bold opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity text-sm md:text-base">
        {t('catalog.playNow')}
      </div>
    </button>
  );
};
