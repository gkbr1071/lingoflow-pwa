import React from 'react';
import { AppProvider, useAppStore } from './hooks/useAppStore';
import { AppShell } from './components/layout/AppShell';
import { WordContextTab } from './components/tabs/WordContextTab';
import { TenseLabTab } from './components/tabs/TenseLabTab';
import { ParallelReadingTab } from './components/tabs/ParallelReadingTab';
import { PronunciationTab } from './components/tabs/PronunciationTab';

const ActiveTabView: React.FC = () => {
  const { activeTab } = useAppStore();

  return (
    <AppShell>
      {activeTab === 'word' && <WordContextTab />}
      {activeTab === 'tense' && <TenseLabTab />}
      {activeTab === 'reading' && <ParallelReadingTab />}
      {activeTab === 'pronunciation' && <PronunciationTab />}
    </AppShell>
  );
};

export function App() {
  return (
    <AppProvider>
      <ActiveTabView />
    </AppProvider>
  );
}

export default App;
