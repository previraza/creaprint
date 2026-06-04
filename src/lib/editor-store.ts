import { v4 as uuidV4 } from "uuid";
import { create } from "zustand";
import type {
  BrochureElement,
  BrochureSide,
  BrochureTemplate,
} from "./templates";

export type ViewMode = "grouped" | "individual";

export interface SlideshowConfig {
  autoPlay: boolean;
  defaultDuration: number; // in seconds
  defaultTransition: "none" | "fade" | "slide" | "zoom";
  transitionDuration: number; // in ms
  loop: boolean;
  showControls: boolean;
  showProgress: boolean;
}

export interface PageConfig {
  // Basic
  name?: string;
  orientation?: "portrait" | "landscape";
  // Slideshow
  duration?: number; // Override default duration for this page
  transition?: "none" | "fade" | "slide" | "zoom";
  // Styling
  borderRadius?: number; // corners in pixels
  padding?: number; // internal padding
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundOpacity?: number;
  shadow?: "none" | "sm" | "md" | "lg" | "xl";
  borderColor?: string;
  borderWidth?: number; // in pixels
  // Dimensions (if not using template format)
  customWidth?: number;
  customHeight?: number;
}

interface EditorState {
  currentTemplate: BrochureTemplate | null;
  currentSideIndex: number; // 0 = front, 1 = back
  currentPanelIndex: number; // 0-2 for each side
  selectedElementId: string | null;
  zoom: number;
  viewMode: ViewMode;
  history: BrochureTemplate[];
  historyIndex: number;
  showLayersPanel: boolean;
  slideshowConfig: SlideshowConfig;
  pageConfigs: Record<string, PageConfig>; // keyed by side id
  clipboardElement: BrochureElement | null;

  // Actions
  setTemplate: (template: BrochureTemplate) => void;
  setCurrentSide: (index: number) => void;
  setCurrentPanel: (sideIndex: number, panelIndex: number) => void;
  selectElement: (id: string | null) => void;
  syncWithURL: (updateURL: (params: string) => void) => void;
  updateElement: (
    sideIndex: number,
    panelIndex: number,
    elementId: string,
    updates: Partial<BrochureElement>,
  ) => void;
  addElement: (
    sideIndex: number,
    panelIndex: number,
    element: BrochureElement,
  ) => void;
  deleteElement: (
    sideIndex: number,
    panelIndex: number,
    elementId: string,
  ) => void;
  duplicateElement: (
    sideIndex: number,
    panelIndex: number,
    elementId: string,
  ) => void;
  setZoom: (zoom: number) => void;
  setViewMode: (mode: ViewMode) => void;
  setShowLayersPanel: (show: boolean) => void;
  updatePanelBackground: (
    sideIndex: number,
    panelIndex: number,
    color: string,
  ) => void;
  updatePanel: (
    sideIndex: number,
    panelIndex: number,
    updates: {
      backgroundImage?: string;
      backgroundOpacity?: number;
      orientation?: "portrait" | "landscape";
    },
  ) => void;
  updateTemplateColors: (
    primary: string,
    secondary: string,
    accent: string,
  ) => void;
  bringToFront: (
    sideIndex: number,
    panelIndex: number,
    elementId: string,
  ) => void;
  sendToBack: (
    sideIndex: number,
    panelIndex: number,
    elementId: string,
  ) => void;
  bringForward: (
    sideIndex: number,
    panelIndex: number,
    elementId: string,
  ) => void;
  sendBackward: (
    sideIndex: number,
    panelIndex: number,
    elementId: string,
  ) => void;
  undo: () => void;
  redo: () => void;
  saveToHistory: () => void;
  // Multi-page actions
  addPage: () => void;
  duplicatePage: (sideIndex: number) => void;
  deletePage: (sideIndex: number) => void;
  reorderPages: (fromIndex: number, toIndex: number) => void;
  isMultiPageMode: () => boolean;
  // Page config actions
  updatePageConfig: (sideId: string, config: Partial<PageConfig>) => void;
  // Slideshow config actions
  updateSlideshowConfig: (config: Partial<SlideshowConfig>) => void;
  // Database actions
  projectId: string | null;
  isSaving: boolean;
  saveProject: (name: string) => Promise<string | null>;
  loadProject: (id: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  // Clipboard actions
  copyElement: (
    sideIndex: number,
    panelIndex: number,
    elementId: string,
  ) => void;
  pasteElement: (sideIndex: number, panelIndex: number) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  currentTemplate: null,
  currentSideIndex: 0,
  currentPanelIndex: 2, // Start with cover panel (rightmost on front)
  selectedElementId: null,
  zoom: 80,
  viewMode: "grouped" as ViewMode,
  history: [],
  historyIndex: -1,
  showLayersPanel: false,
  slideshowConfig: {
    autoPlay: true,
    defaultDuration: 5,
    defaultTransition: "fade",
    transitionDuration: 500,
    loop: true,
    showControls: true,
    showProgress: true,
  },
  pageConfigs: {},
  projectId: null,
  isSaving: false,
  clipboardElement: null,

  setTemplate: (template) => {
    const templateCopy = JSON.parse(JSON.stringify(template));
    // Ensure currentPanelIndex is valid for this template
    const panelsPerSide = templateCopy.sides[0]?.panels?.length || 0;
    const validPanelIndex = Math.min(2, panelsPerSide - 1);

    set({
      currentTemplate: templateCopy,
      currentSideIndex: 0,
      currentPanelIndex: validPanelIndex >= 0 ? validPanelIndex : 0,
      selectedElementId: null,
      history: [templateCopy],
      historyIndex: 0,
    });
  },

  setCurrentSide: (index) =>
    set({ currentSideIndex: index, selectedElementId: null }),

  setCurrentPanel: (sideIndex, panelIndex) => {
    const { currentSideIndex, currentPanelIndex } = get();
    // Only clear selection if switching to a different panel
    if (currentSideIndex !== sideIndex || currentPanelIndex !== panelIndex) {
      set({
        currentSideIndex: sideIndex,
        currentPanelIndex: panelIndex,
        selectedElementId: null,
      });
    }
  },

  selectElement: (id) => set({ selectedElementId: id }),

  updateElement: (sideIndex, panelIndex, elementId, updates) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    const element = panel.elements.find(
      (e: BrochureElement) => e.id === elementId,
    );
    if (element) {
      Object.assign(element, updates);
      set({ currentTemplate: newTemplate });
      saveToHistory();
    }
  },

  addElement: (sideIndex, panelIndex, element) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    panel.elements.push(element);
    set({ currentTemplate: newTemplate });
    saveToHistory();
  },

  deleteElement: (sideIndex, panelIndex, elementId) => {
    const { currentTemplate, saveToHistory, selectedElementId } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    panel.elements = panel.elements.filter(
      (e: BrochureElement) => e.id !== elementId,
    );
    set({
      currentTemplate: newTemplate,
      selectedElementId:
        selectedElementId === elementId ? null : selectedElementId,
    });
    saveToHistory();
  },

  duplicateElement: (sideIndex, panelIndex, elementId) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    const element = panel.elements.find(
      (e: BrochureElement) => e.id === elementId,
    );
    if (element) {
      const newElement = {
        ...element,
        id: `${element.id}-copy-${Date.now()}`,
        x: element.x + 20,
        y: element.y + 20,
      };
      panel.elements.push(newElement);
      set({ currentTemplate: newTemplate, selectedElementId: newElement.id });
      saveToHistory();
    }
  },

  setZoom: (zoom) => set({ zoom }),

  setViewMode: (mode) => set({ viewMode: mode }),

  setShowLayersPanel: (show) => set({ showLayersPanel: show }),

  updatePanelBackground: (sideIndex, panelIndex, color) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    panel.backgroundColor = color;
    set({ currentTemplate: newTemplate });
    saveToHistory();
  },

  updatePanel: (sideIndex, panelIndex, updates) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    Object.assign(panel, updates);
    set({ currentTemplate: newTemplate });
    saveToHistory();
  },

  updateTemplateColors: (primary, secondary, accent) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    newTemplate.primaryColor = primary;
    newTemplate.secondaryColor = secondary;
    newTemplate.accentColor = accent;
    set({ currentTemplate: newTemplate });
    saveToHistory();
  },

  bringToFront: (sideIndex, panelIndex, elementId) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    const maxZIndex = Math.max(
      ...panel.elements.map((e: BrochureElement) => e.zIndex || 1),
      0,
    );
    const element = panel.elements.find(
      (e: BrochureElement) => e.id === elementId,
    );
    if (element) {
      element.zIndex = maxZIndex + 1;
      set({ currentTemplate: newTemplate });
      saveToHistory();
    }
  },

  sendToBack: (sideIndex, panelIndex, elementId) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    const minZIndex = Math.min(
      ...panel.elements.map((e: BrochureElement) => e.zIndex || 1),
      1,
    );
    const element = panel.elements.find(
      (e: BrochureElement) => e.id === elementId,
    );
    if (element) {
      element.zIndex = Math.max(0, minZIndex - 1);
      set({ currentTemplate: newTemplate });
      saveToHistory();
    }
  },

  bringForward: (sideIndex, panelIndex, elementId) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    const element = panel.elements.find(
      (e: BrochureElement) => e.id === elementId,
    );
    if (element) {
      element.zIndex = (element.zIndex || 1) + 1;
      set({ currentTemplate: newTemplate });
      saveToHistory();
    }
  },

  sendBackward: (sideIndex, panelIndex, elementId) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    const element = panel.elements.find(
      (e: BrochureElement) => e.id === elementId,
    );
    if (element) {
      element.zIndex = Math.max(0, (element.zIndex || 1) - 1);
      set({ currentTemplate: newTemplate });
      saveToHistory();
    }
  },

  saveToHistory: () => {
    const { currentTemplate, history, historyIndex } = get();
    if (!currentTemplate) return;

    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(currentTemplate)));
    set({
      history: newHistory.slice(-50),
      historyIndex: Math.min(newHistory.length - 1, 49),
    });
  },

  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex > 0) {
      set({
        currentTemplate: JSON.parse(JSON.stringify(history[historyIndex - 1])),
        historyIndex: historyIndex - 1,
      });
    }
  },

  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex < history.length - 1) {
      set({
        currentTemplate: JSON.parse(JSON.stringify(history[historyIndex + 1])),
        historyIndex: historyIndex + 1,
      });
    }
  },

  syncWithURL: (updateURL) => {
    const {
      currentTemplate,
      currentSideIndex,
      currentPanelIndex,
      selectedElementId,
    } = get();
    if (!currentTemplate) return;

    const params = new URLSearchParams();
    params.set("templateId", currentTemplate.id);
    params.set("side", String(currentSideIndex));
    params.set("panel", String(currentPanelIndex));
    if (selectedElementId) {
      params.set("element", selectedElementId);
    }

    updateURL(`?${params.toString()}`);
  },

  moveElement: (
    sideIndex: number,
    panelIndex: number,
    elementId: string,
    dx: number,
    dy: number,
  ) => {
    const { currentTemplate, saveToHistory } = get();
    if (!currentTemplate) return;

    const newTemplate: BrochureTemplate = JSON.parse(
      JSON.stringify(currentTemplate),
    );
    const panel = newTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    const element = panel.elements.find((e) => e.id === elementId);
    if (!element) return;

    element.x += dx;
    element.y += dy;
    set({ currentTemplate: newTemplate });
    saveToHistory();
  },

  // Check if in multi-page mode (pages mode vs recto-verso)
  isMultiPageMode: () => {
    const { currentTemplate } = get();
    if (!currentTemplate) return false;
    // Multi-page mode if first side has page-* id pattern
    return currentTemplate.sides[0]?.id.startsWith("page-");
  },

  // Add a new blank page
  addPage: () => {
    const { currentTemplate, saveToHistory, isMultiPageMode } = get();
    if (!currentTemplate || !isMultiPageMode()) return;

    const newTemplate: BrochureTemplate = JSON.parse(
      JSON.stringify(currentTemplate),
    );
    const pageCount = newTemplate.sides.length;
    const lastSide = newTemplate.sides[pageCount - 1];

    // Create new page based on last page structure
    const newSide: BrochureSide = {
      id: `page-${uuidV4()}`,
      name: `Page ${pageCount + 1}`,
      panels: lastSide.panels.map((panel) => ({
        id: uuidV4(),
        name: panel.name,
        elements: [],
        backgroundColor: "#FFFFFF",
      })),
    };

    newTemplate.sides.push(newSide);
    set({
      currentTemplate: newTemplate,
      currentSideIndex: newTemplate.sides.length - 1,
      currentPanelIndex: 0,
      selectedElementId: null,
    });
    saveToHistory();
  },

  // Duplicate an existing page
  duplicatePage: (sideIndex) => {
    const { currentTemplate, saveToHistory, isMultiPageMode, pageConfigs } =
      get();
    if (!currentTemplate || !isMultiPageMode()) return;

    const newTemplate: BrochureTemplate = JSON.parse(
      JSON.stringify(currentTemplate),
    );
    const sourceSide = newTemplate.sides[sideIndex];
    if (!sourceSide) return;

    const newSideId = `page-${uuidV4()}`;
    const newSide: BrochureSide = {
      id: newSideId,
      name: `${sourceSide.name} (copie)`,
      panels: sourceSide.panels.map((panel) => ({
        ...panel,
        id: uuidV4(),
        elements: panel.elements.map((el) => ({
          ...el,
          id: `${el.id}-copy-${Date.now()}`,
        })),
      })),
    };

    // Insert after source
    newTemplate.sides.splice(sideIndex + 1, 0, newSide);

    // Rename pages
    newTemplate.sides.forEach((side, idx) => {
      if (side.id.startsWith("page-")) {
        side.name = `Page ${idx + 1}`;
      }
    });

    // Copy page config if exists
    const newPageConfigs = { ...pageConfigs };
    if (pageConfigs[sourceSide.id]) {
      newPageConfigs[newSideId] = { ...pageConfigs[sourceSide.id] };
    }

    set({
      currentTemplate: newTemplate,
      currentSideIndex: sideIndex + 1,
      currentPanelIndex: 0,
      selectedElementId: null,
      pageConfigs: newPageConfigs,
    });
    saveToHistory();
  },

  // Delete a page
  deletePage: (sideIndex) => {
    const {
      currentTemplate,
      saveToHistory,
      isMultiPageMode,
      currentSideIndex,
      pageConfigs,
    } = get();
    if (!currentTemplate || !isMultiPageMode()) return;
    if (currentTemplate.sides.length <= 1) return; // Keep at least one page

    const newTemplate: BrochureTemplate = JSON.parse(
      JSON.stringify(currentTemplate),
    );
    const deletedSide = newTemplate.sides[sideIndex];
    newTemplate.sides.splice(sideIndex, 1);

    // Rename remaining pages
    newTemplate.sides.forEach((side, idx) => {
      if (side.id.startsWith("page-")) {
        side.name = `Page ${idx + 1}`;
      }
    });

    // Remove page config
    const newPageConfigs = { ...pageConfigs };
    if (deletedSide) {
      delete newPageConfigs[deletedSide.id];
    }

    // Adjust current side index if needed
    const newSideIndex = Math.min(
      currentSideIndex,
      newTemplate.sides.length - 1,
    );

    set({
      currentTemplate: newTemplate,
      currentSideIndex: newSideIndex,
      selectedElementId: null,
      pageConfigs: newPageConfigs,
    });
    saveToHistory();
  },

  // Reorder pages
  reorderPages: (fromIndex, toIndex) => {
    const { currentTemplate, saveToHistory, isMultiPageMode } = get();
    if (!currentTemplate || !isMultiPageMode()) return;
    if (fromIndex === toIndex) return;

    const newTemplate: BrochureTemplate = JSON.parse(
      JSON.stringify(currentTemplate),
    );
    const [movedSide] = newTemplate.sides.splice(fromIndex, 1);
    newTemplate.sides.splice(toIndex, 0, movedSide);

    // Rename pages
    newTemplate.sides.forEach((side, idx) => {
      if (side.id.startsWith("page-")) {
        side.name = `Page ${idx + 1}`;
      }
    });

    set({
      currentTemplate: newTemplate,
      currentSideIndex: toIndex,
      selectedElementId: null,
    });
    saveToHistory();
  },

  // Update page config
  updatePageConfig: (sideId, config) => {
    const { pageConfigs } = get();
    set({
      pageConfigs: {
        ...pageConfigs,
        [sideId]: {
          ...pageConfigs[sideId],
          ...config,
        },
      },
    });
  },

  // Update slideshow config
  updateSlideshowConfig: (config) => {
    const { slideshowConfig } = get();
    set({
      slideshowConfig: {
        ...slideshowConfig,
        ...config,
      },
    });
  },

  // Database actions
  saveProject: async (name: string) => {
    set({ isSaving: true });
    try {
      const { currentTemplate } = get();
      if (!currentTemplate) {
        console.error("No template to save");
        return null;
      }

      const payload = {
        name,
        templateData: currentTemplate,
        format: currentTemplate.sides[0]?.id.startsWith("page-")
          ? "multi-page"
          : "trifold-a4",
        category: currentTemplate.category || "custom",
      };

      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to save project");
      }

      const saved = await response.json();
      set({ projectId: saved.id });
      return saved.id;
    } catch (error) {
      console.error("Error saving project:", error);
      return null;
    } finally {
      set({ isSaving: false });
    }
  },

  loadProject: async (id: string) => {
    set({ isSaving: true });
    try {
      const response = await fetch(`/api/projects/${id}`);

      if (!response.ok) {
        throw new Error("Failed to load project");
      }

      const loaded = await response.json();
      set({
        projectId: id,
        currentTemplate: loaded.templateData,
        history: [loaded.templateData],
        historyIndex: 0,
      });
    } catch (error) {
      console.error("Error loading project:", error);
    } finally {
      set({ isSaving: false });
    }
  },

  deleteProject: async (id: string) => {
    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete project");
      }

      // Clear if this was the current project
      const { projectId } = get();
      if (projectId === id) {
        set({ projectId: null });
      }
    } catch (error) {
      console.error("Error deleting project:", error);
    }
  },

  // Copy element to clipboard
  copyElement: (sideIndex, panelIndex, elementId) => {
    const { currentTemplate } = get();
    if (!currentTemplate) return;

    const panel = currentTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    const element = panel.elements.find(
      (e: BrochureElement) => e.id === elementId,
    );
    if (element) {
      // Store a copy (without the id so paste can generate a new one)
      const { ...elementWithoutId } = element;
      set({ clipboardElement: elementWithoutId as BrochureElement });
    }
  },

  // Paste element from clipboard
  pasteElement: (sideIndex, panelIndex) => {
    const { currentTemplate, clipboardElement, saveToHistory } = get();
    if (!currentTemplate || !clipboardElement) return;

    const panel = currentTemplate.sides[sideIndex]?.panels[panelIndex];
    if (!panel) return;

    const newElement: BrochureElement = {
      ...JSON.parse(JSON.stringify(clipboardElement)),
      id: uuidV4(),
      x: (clipboardElement.x || 0) + 10,
      y: (clipboardElement.y || 0) + 10,
    };

    const newTemplate = JSON.parse(JSON.stringify(currentTemplate));
    newTemplate.sides[sideIndex].panels[panelIndex].elements.push(newElement);

    set({
      currentTemplate: newTemplate,
      selectedElementId: newElement.id,
    });
    saveToHistory();
  },
}));
