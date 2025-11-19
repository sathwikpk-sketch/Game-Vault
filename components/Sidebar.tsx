import React from 'react';
import { Gamepad2, Library, Heart, Image as ImageIcon, Video, Wand2 } from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView }) => {
  const navItems = [
    { view: AppView.DASHBOARD, label: 'Dashboard', icon: Gamepad2 },
    { view: AppView.COLLECTION, label: 'My Collection', icon: Library },
    { view: AppView.WISHLIST, label: 'Wishlist', icon: Heart },
    { type: 'divider' },
    { view: AppView.IMAGEN, label: 'Cover Generator', icon: ImageIcon },
    { view: AppView.EDITOR, label: 'Magic Editor', icon: Wand2 },
    { view: AppView.VEO, label: 'Veo Studio', icon: Video },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-full fixed left-0 top-0 z-10">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-indigo-600 p-2 rounded-lg">
          <Gamepad2 className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-xl font-bold text-white tracking-tight">Game Vault</h1>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item, idx) => {
          if (item.type === 'divider') {
            return <div key={idx} className="h-px bg-slate-800 my-4 mx-2" />;
          }
          // Explicit cast since we checked for divider
          const navItem = item as { view: AppView; label: string; icon: React.ElementType };
          const isActive = currentView === navItem.view;
          
          return (
            <button
              key={navItem.view}
              onClick={() => onChangeView(navItem.view)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <navItem.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span className="font-medium">{navItem.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-6 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-lg p-4">
          <p className="text-xs text-slate-500 uppercase font-bold mb-2">Powered By</p>
          <div className="flex items-center gap-2 text-sm text-indigo-400 font-semibold">
            <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
            Gemini 2.5 & Veo
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;