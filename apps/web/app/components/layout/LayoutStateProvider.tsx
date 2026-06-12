'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface LayoutState {
  leftOpen: boolean;
  rightOpen: boolean;
  isSettingsOpen: boolean;
  toggleLeft: () => void;
  toggleRight: () => void;
  toggleSettings: () => void;
  closeAll: () => void;
}

const LayoutStateContext = createContext<LayoutState | undefined>(undefined);

export function LayoutStateProvider({ children }: { children: ReactNode }) {
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const toggleLeft = () => setLeftOpen(!leftOpen);
  const toggleRight = () => setRightOpen(!rightOpen);
  const toggleSettings = () => setIsSettingsOpen(!isSettingsOpen);
  
  const closeAll = () => {
    setLeftOpen(false);
    setRightOpen(false);
    setIsSettingsOpen(false);
  };

  const value = {
    leftOpen,
    rightOpen,
    isSettingsOpen,
    toggleLeft,
    toggleRight,
    toggleSettings,
    closeAll,
  };

  return (
    <LayoutStateContext.Provider value={value}>
      {children}
    </LayoutStateContext.Provider>
  );
}

export function useLayoutState() {
  const context = useContext(LayoutStateContext);
  if (context === undefined) {
    throw new Error('useLayoutState must be used within a LayoutStateProvider');
  }
  return context;
}
