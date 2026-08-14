import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useUIStore = create(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarOpen: true,
      currency: 'INR',

      setTheme: (theme) => {
        set({ theme })
        if (theme === 'dark') {
          document.documentElement.classList.remove('light')
        } else {
          document.documentElement.classList.add('light')
        }
      },
      toggleTheme: () =>
        set((state) => {
          const next = state.theme === 'dark' ? 'light' : 'dark'
          if (next === 'dark') {
            document.documentElement.classList.remove('light')
          } else {
            document.documentElement.classList.add('light')
          }
          return { theme: next }
        }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setCurrency: (currency) => set({ currency }),
    }),
    {
      name: 'smartspend-ui',
      partialize: (state) => ({ theme: state.theme, currency: state.currency }),
    }
  )
)
