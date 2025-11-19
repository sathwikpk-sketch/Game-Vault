import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import GameCard from './components/GameCard';
import AIChat from './components/AIChat';
import ImagenGenerator from './components/ImagenGenerator';
import ImageEditor from './components/ImageEditor';
import VeoStudio from './components/VeoStudio';
import { AppView, Game, GameStatus } from './types';
import { Plus, Search, Loader2 } from 'lucide-react';
import { generateGameDetails } from './services/geminiService';

// Mock Initial Data
const INITIAL_GAMES: Game[] = [
  {
    id: '1',
    title: 'Cyber Odyssey 2077',
    platform: 'PC',
    status: GameStatus.COLLECTION,
    coverUrl: 'https://picsum.photos/300/400?random=1',
    description: 'A futuristic RPG set in a neon-lit metropolis.',
    rating: 4.5,
    releaseDate: '2020'
  },
  {
    id: '2',
    title: 'Elden Ring',
    platform: 'PS5',
    status: GameStatus.PLAYING,
    coverUrl: 'https://picsum.photos/300/400?random=2',
    description: 'An action RPG set in the Lands Between.',
    rating: 4.9,
    releaseDate: '2022'
  },
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [games, setGames] = useState<Game[]>(INITIAL_GAMES);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Add Game State
  const [newGameTitle, setNewGameTitle] = useState('');
  const [isAutoFilling, setIsAutoFilling] = useState(false);

  const filteredGames = games.filter(g => {
    if (currentView === AppView.COLLECTION) return g.status === GameStatus.COLLECTION || g.status === GameStatus.PLAYING || g.status === GameStatus.COMPLETED;
    if (currentView === AppView.WISHLIST) return g.status === GameStatus.WISHLIST;
    return true;
  });

  const handleAddGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGameTitle) return;
    
    setIsAutoFilling(true);
    
    // Use Gemini to fetch details
    const details = await generateGameDetails(newGameTitle);
    
    const newGame: Game = {
        id: Date.now().toString(),
        title: newGameTitle,
        platform: 'PC', // Default
        status: GameStatus.COLLECTION,
        coverUrl: `https://picsum.photos/300/400?random=${Date.now()}`,
        description: details.description || "No description available.",
        releaseDate: details.releaseYear,
    };

    setGames(prev => [newGame, ...prev]);
    setIsAutoFilling(false);
    setNewGameTitle('');
    setIsAddModalOpen(false);
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.IMAGEN:
        return <ImagenGenerator />;
      case AppView.EDITOR:
        return <ImageEditor />;
      case AppView.VEO:
        return <VeoStudio />;
      default:
        return (
          <>
            {/* Dashboard/List Header */}
            <div className="flex justify-between items-center mb-8">
              <div>
                 <h2 className="text-3xl font-bold text-white mb-2">
                    {currentView === AppView.DASHBOARD ? 'Dashboard' : 
                     currentView === AppView.COLLECTION ? 'My Collection' : 'Wishlist'}
                 </h2>
                 <p className="text-slate-400">Manage your library and explore new worlds.</p>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-lg shadow-indigo-900/20"
              >
                <Plus className="w-5 h-5" />
                Add Game
              </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredGames.map(game => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      
      <main className="flex-1 ml-64 p-8 relative min-h-screen overflow-y-auto">
        {renderContent()}
      </main>

      <AIChat />

      {/* Add Game Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 w-full max-w-md shadow-2xl">
                <h3 className="text-xl font-bold text-white mb-4">Add to Vault</h3>
                <form onSubmit={handleAddGame} className="space-y-4">
                    <div>
                        <label className="block text-sm text-slate-400 mb-1">Game Title</label>
                        <input 
                            autoFocus
                            type="text" 
                            value={newGameTitle}
                            onChange={e => setNewGameTitle(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="e.g. The Legend of Zelda"
                        />
                        <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                            <Search className="w-3 h-3" /> 
                            Gemini will auto-fill details
                        </p>
                    </div>
                    <div className="flex gap-3 mt-6">
                        <button 
                            type="button"
                            onClick={() => setIsAddModalOpen(false)}
                            className="flex-1 py-3 rounded-xl bg-slate-700 text-slate-300 hover:bg-slate-600 font-medium"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            disabled={isAutoFilling || !newGameTitle}
                            className="flex-1 py-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 font-medium disabled:opacity-50 flex justify-center items-center gap-2"
                        >
                            {isAutoFilling ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                            {isAutoFilling ? 'Scouting...' : 'Add Game'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;