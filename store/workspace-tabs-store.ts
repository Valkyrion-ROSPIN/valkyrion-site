import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Workspace Tab Management Store
 * Manages open entity tabs in the workspace (Gotham-style multi-entity view)
 */

export interface WorkspaceTab {
  id: string;
  entityId: string;
  entityName: string;
  entityType: string;
  isPinned: boolean;
  lastAccessed: number;
}

interface WorkspaceTabsState {
  tabs: WorkspaceTab[];
  activeTabId: string | null;
  maxTabs: number;

  // Actions
  openTab: (tab: Omit<WorkspaceTab, "isPinned" | "lastAccessed">) => void;
  closeTab: (tabId: string) => void;
  setActiveTab: (tabId: string) => void;
  pinTab: (tabId: string) => void;
  unpinTab: (tabId: string) => void;
  closeAllTabs: () => void;
  closeOtherTabs: (tabId: string) => void;
  reorderTabs: (fromIndex: number, toIndex: number) => void;
}

export const useWorkspaceTabsStore = create<WorkspaceTabsState>()(
  persist(
    (set, get) => ({
      tabs: [],
      activeTabId: null,
      maxTabs: 10,

      openTab: (newTab) => {
        const { tabs, maxTabs } = get();
        
        // Check if tab already exists
        const existingTab = tabs.find((t) => t.id === newTab.id);
        if (existingTab) {
          // Tab exists, just activate it and update lastAccessed
          set({
            activeTabId: existingTab.id,
            tabs: tabs.map((t) =>
              t.id === existingTab.id
                ? { ...t, lastAccessed: Date.now() }
                : t
            ),
          });
          return;
        }

        // Create new tab
        const tab: WorkspaceTab = {
          ...newTab,
          isPinned: false,
          lastAccessed: Date.now(),
        };

        // If at max tabs, close least recently used unpinned tab
        let updatedTabs = [...tabs];
        if (tabs.length >= maxTabs) {
          const unpinnedTabs = tabs.filter((t) => !t.isPinned);
          if (unpinnedTabs.length > 0) {
            const lruTab = unpinnedTabs.reduce((oldest, current) =>
              current.lastAccessed < oldest.lastAccessed ? current : oldest
            );
            updatedTabs = updatedTabs.filter((t) => t.id !== lruTab.id);
          } else {
            // All tabs pinned, can't open new one
            console.warn("Maximum tabs reached and all are pinned");
            return;
          }
        }

        set({
          tabs: [...updatedTabs, tab],
          activeTabId: tab.id,
        });
      },

      closeTab: (tabId) => {
        const { tabs, activeTabId } = get();
        const newTabs = tabs.filter((t) => t.id !== tabId);

        // If closing active tab, activate another tab
        let newActiveTabId = activeTabId;
        if (activeTabId === tabId) {
          if (newTabs.length > 0) {
            // Activate most recently accessed tab
            const mostRecent = newTabs.reduce((latest, current) =>
              current.lastAccessed > latest.lastAccessed ? current : latest
            );
            newActiveTabId = mostRecent.id;
          } else {
            newActiveTabId = null;
          }
        }

        set({
          tabs: newTabs,
          activeTabId: newActiveTabId,
        });
      },

      setActiveTab: (tabId) => {
        const { tabs } = get();
        set({
          activeTabId: tabId,
          tabs: tabs.map((t) =>
            t.id === tabId ? { ...t, lastAccessed: Date.now() } : t
          ),
        });
      },

      pinTab: (tabId) => {
        const { tabs } = get();
        set({
          tabs: tabs.map((t) =>
            t.id === tabId ? { ...t, isPinned: true } : t
          ),
        });
      },

      unpinTab: (tabId) => {
        const { tabs } = get();
        set({
          tabs: tabs.map((t) =>
            t.id === tabId ? { ...t, isPinned: false } : t
          ),
        });
      },

      closeAllTabs: () => {
        set({
          tabs: [],
          activeTabId: null,
        });
      },

      closeOtherTabs: (tabId) => {
        const { tabs } = get();
        const targetTab = tabs.find((t) => t.id === tabId);
        if (targetTab) {
          set({
            tabs: [targetTab],
            activeTabId: targetTab.id,
          });
        }
      },

      reorderTabs: (fromIndex, toIndex) => {
        const { tabs } = get();
        const newTabs = [...tabs];
        const [movedTab] = newTabs.splice(fromIndex, 1);
        newTabs.splice(toIndex, 0, movedTab);
        set({ tabs: newTabs });
      },
    }),
    {
      name: "rospin-workspace-tabs",
      partialize: (state) => ({
        tabs: state.tabs,
        activeTabId: state.activeTabId,
      }),
    }
  )
);