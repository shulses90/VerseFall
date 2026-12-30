import React, { useMemo, useState } from 'react';
import { Lock, Search, X } from 'lucide-react';
import { Language, LoreEntry } from '../types';
import { LORE_DATA } from '../lore';
import { translations } from '../translations';

interface EncyclopediaProps {
  unlockedIds: Set<string>;
  onClose: () => void;
  language: Language;
}

const ALL_LORE: LoreEntry[] = Object.values(LORE_DATA);

const Encyclopedia: React.FC<EncyclopediaProps> = ({
  unlockedIds,
  onClose,
  language,
}) => {
  const t = translations[language];
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const firstUnlocked = ALL_LORE.find((entry) => unlockedIds.has(entry.id));
    return firstUnlocked?.id ?? null;
  });

  const categories = useMemo(() => {
    const set = new Set<string>();
    ALL_LORE.forEach((entry) =>
      set.add(language === 'fr' ? entry.category_fr : entry.category)
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [language]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_LORE.filter((entry) => {
      const cat = language === 'fr' ? entry.category_fr : entry.category;
      if (activeCategory !== 'ALL' && cat !== activeCategory) return false;
      if (!q) return true;
      if (!unlockedIds.has(entry.id)) return false;
      const title = (language === 'fr' ? entry.title_fr : entry.title).toLowerCase();
      const body = (language === 'fr' ? entry.content_fr : entry.content).toLowerCase();
      return title.includes(q) || body.includes(q);
    });
  }, [activeCategory, language, search, unlockedIds]);

  const selectedEntry = selectedId ? LORE_DATA[selectedId] ?? null : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.codex.title}
      className="fixed inset-0 bg-obsidian-950/85 z-50 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[85vh] max-h-[760px] bg-obsidian-900 border border-brass-400/35 flex flex-col overflow-hidden animate-panel-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-brass-200">
              {t.codex.title}
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-0.5 tabular-nums">
              {unlockedIds.size} / {ALL_LORE.length} {t.codex.unlockedProgress}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.codex.close}
            className="w-10 h-10 inline-flex items-center justify-center bg-obsidian-850 hover:bg-obsidian-800 border border-slate-700 text-slate-300 hover:text-brass-200 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="px-6 py-3 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 bg-obsidian-950/60">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCategory('ALL')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeCategory === 'ALL'
                  ? 'bg-brass-400 text-obsidian-950 font-semibold'
                  : 'bg-obsidian-900 text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              {t.codex.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-brass-400 text-obsidian-950 font-semibold'
                    : 'bg-obsidian-900 text-slate-300 hover:text-white border border-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search
              className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.codex.searchPlaceholder}
              aria-label={t.codex.searchPlaceholder}
              className="w-full pl-9 pr-3 py-1.5 bg-obsidian-900 border border-slate-800 focus:border-brass-400/60 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Split Content */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          <aside className="w-full md:w-72 border-b md:border-b-0 md:border-r border-slate-800 overflow-y-auto p-3 space-y-1 bg-obsidian-950/40 max-h-48 md:max-h-none">
            {filteredEntries.map((entry) => {
              const isUnlocked = unlockedIds.has(entry.id);
              const title = language === 'fr' ? entry.title_fr : entry.title;
              const category = language === 'fr' ? entry.category_fr : entry.category;
              const isSelected = selectedId === entry.id;

              return (
                <button
                  key={entry.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => isUnlocked && setSelectedId(entry.id)}
                  className={`w-full text-left px-3 py-2.5 transition-colors flex items-center justify-between gap-2 ${
                    !isUnlocked
                      ? 'text-slate-600 cursor-not-allowed'
                      : isSelected
                        ? 'bg-obsidian-800 text-brass-200 border border-brass-400/35'
                        : 'text-slate-300 hover:bg-obsidian-850 border border-transparent'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {isUnlocked ? title : t.codex.locked}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      {category}
                    </p>
                  </div>
                  {!isUnlocked && (
                    <Lock className="w-3.5 h-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </aside>

          <section className="flex-1 overflow-y-auto p-6 sm:p-8">
            {selectedEntry && unlockedIds.has(selectedEntry.id) ? (
              <div className="max-w-2xl">
                <p className="text-xs font-mono text-brass-400">
                  {language === 'fr' ? selectedEntry.category_fr : selectedEntry.category}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-100 mt-1">
                  {language === 'fr' ? selectedEntry.title_fr : selectedEntry.title}
                </h3>
                <p className="text-sm text-brass-200/90 mt-2">
                  {language === 'fr' ? selectedEntry.summary_fr : selectedEntry.summary}
                </p>
                <div className="h-px bg-slate-800 my-5" />
                <p className="text-base text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {language === 'fr' ? selectedEntry.content_fr : selectedEntry.content}
                </p>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-center text-slate-500 text-sm">
                <p>{t.codex.selectPrompt}</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default Encyclopedia;