"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { Search, Keyboard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CommandPaletteItem {
  id: string;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  shortcut?: string;
  onSelect: () => void;
  keywords?: string[];
}

interface CommandPaletteProps {
  items?: CommandPaletteItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const defaultItems: CommandPaletteItem[] = [
  {
    id: "search",
    title: "Global Search",
    description: "Search across all apps, tools, and projects",
    icon: <Search className="h-4 w-4" />,
    shortcut: "⌘K",
    onSelect: () => console.log("Search"),
    keywords: ["search", "find", "global"],
  },
  {
    id: "new-app",
    title: "Add Application",
    description: "Add a new application to your workspace",
    icon: <Keyboard className="h-4 w-4" />,
    shortcut: "⌘N",
    onSelect: () => console.log("New App"),
    keywords: ["add", "new", "application", "app"],
  },
  {
    id: "settings",
    title: "Settings",
    description: "Open settings panel",
    icon: <Keyboard className="h-4 w-4" />,
    shortcut: "⌘,",
    onSelect: () => console.log("Settings"),
    keywords: ["settings", "preferences", "config"],
  },
];

export function CommandPalette({ items = defaultItems, open: controlledOpen, onOpenChange }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const open = controlledOpen ?? isOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen !== undefined) {
        onOpenChange?.(next);
      } else {
        setIsOpen(next);
      }
    },
    [controlledOpen, onOpenChange]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [setOpen]);

  useEffect(() => {
    if (open) {
      // Resets on open and focuses the input — a genuine external-system sync (DOM
      // focus), not state derivable during render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const filteredItems = items.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.description?.toLowerCase().includes(query.toLowerCase()) ||
      item.keywords?.some((k) => k.toLowerCase().includes(query.toLowerCase()))
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + 1, filteredItems.length - 1));
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case "Enter":
          e.preventDefault();
          if (filteredItems[selectedIndex]) {
            filteredItems[selectedIndex].onSelect();
            setOpen(false);
          }
          break;
        case "Escape":
          setOpen(false);
          break;
      }
    },
    [filteredItems, selectedIndex, setOpen]
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20" onClick={() => setOpen(false)}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-background/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-2xl bg-popover border border-border rounded-xl shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 p-4 border-b border-border">
              <Search className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a command or search..."
                className="flex-1 bg-transparent text-lg text-foreground placeholder:text-muted-foreground focus:outline-none"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="px-2 py-1 text-xs text-muted-foreground bg-muted rounded">
                <span className="hidden sm:inline">⌘</span>K
              </kbd>
            </div>

            <div ref={listRef} className="max-h-96 overflow-y-auto">
              {filteredItems.length > 0 ? (
                filteredItems.map((item, index) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      item.onSelect();
                      setOpen(false);
                    }}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={cn(
                      "w-full px-4 py-3 text-left transition-colors flex items-center gap-3",
                      index === selectedIndex
                        ? "bg-accent text-accent-foreground"
                        : "hover:bg-accent/50"
                    )}
                  >
                    <div className="flex items-center justify-center h-8 w-8 flex-shrink-0">
                      {item.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.title}</p>
                      {item.description && (
                        <p className="text-sm opacity-70 truncate">{item.description}</p>
                      )}
                    </div>
                    {item.shortcut && (
                      <kbd className="px-2 py-0.5 text-xs opacity-60 bg-muted rounded">
                        {item.shortcut}
                      </kbd>
                    )}
                  </button>
                ))
              ) : (
                <div className="px-4 py-8 text-center text-muted-foreground">
                  No commands found
                </div>
              )}
            </div>

            <div className="px-4 py-2 border-t border-border text-xs text-muted-foreground flex items-center justify-between">
              <span>↑↓ Navigate • Enter Select • Esc Close</span>
              <span className="flex items-center gap-1">
                <Keyboard className="h-3 w-3" />
                <span>⌘K</span>
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}