import React from 'react';
import { Calendar, Star } from 'lucide-react';
import { Game } from '../types';

interface GameCardProps {
  game: Game;
  onEdit?: (game: Game) => void;
}

const GameCard: React.FC<GameCardProps> = ({ game, onEdit }) => {
  return (
    <div 
      className="group relative bg-slate-800 rounded-2xl overflow-hidden border border-slate-700/50 hover:border-indigo-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-900/20 cursor-pointer"
      onClick={() => onEdit?.(game)}
    >
      <div className="aspect-[3/4] w-full overflow-hidden relative">
        <img 
          src={game.coverUrl} 
          alt={game.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-80" />
        <div className="absolute bottom-0 left-0 p-4 w-full">
            <div className="flex items-center justify-between mb-1">
                 <span className="text-xs font-bold text-indigo-400 bg-indigo-900/50 px-2 py-1 rounded-full backdrop-blur-sm border border-indigo-500/20">
                    {game.platform}
                 </span>
                 {game.rating && (
                     <div className="flex items-center gap-1 text-yellow-400 bg-black/40 px-2 py-1 rounded-full backdrop-blur-sm">
                        <Star className="w-3 h-3 fill-yellow-400" />
                        <span className="text-xs font-bold">{game.rating}</span>
                     </div>
                 )}
            </div>
            <h3 className="text-lg font-bold text-white leading-tight truncate">{game.title}</h3>
        </div>
      </div>
      <div className="p-4">
        <p className="text-sm text-slate-400 line-clamp-2 mb-3 h-10">{game.description}</p>
        <div className="flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>{game.releaseDate || 'TBA'}</span>
            </div>
            <span className={`px-2 py-0.5 rounded-full border ${
                game.status === 'Collection' ? 'border-emerald-500/30 text-emerald-400' :
                game.status === 'Wishlist' ? 'border-pink-500/30 text-pink-400' :
                'border-slate-600 text-slate-400'
            }`}>
                {game.status}
            </span>
        </div>
      </div>
    </div>
  );
};

export default GameCard;