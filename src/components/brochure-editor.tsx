"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useEditorStore } from "@/lib/editor-store";
import { EditorToolbar } from "./editor-toolbar";
import { ElementsSidebar } from "./elements-sidebar";
import { EditorCanvas } from "./editor-canvas";
import { PropertiesPanel } from "./properties-panel";
import { PageNavigator } from "./page-navigator";
import { ExportDialog } from "./export-dialog";

interface BrochureEditorProps {
  onBack: () => void;
}

export function BrochureEditor({ onBack }: BrochureEditorProps) {
  const router = useRouter();
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showPageNavigator, setShowPageNavigator] = useState(true);
  const {
    currentTemplate,
    undo,
    redo,
    selectedElementId,
    currentSideIndex,
    currentPanelIndex,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    deleteElement,
    duplicateElement,
    updateElement,
    selectElement,
    zoom,
    setZoom,
    copyElement,
    pasteElement,
  } = useEditorStore();

  // URL sync removed - now using route-based navigation
  // Editor state is managed purely through Zustand store

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if editing text
      if (
        (e.target as HTMLElement).tagName === "INPUT" ||
        (e.target as HTMLElement).tagName === "TEXTAREA"
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "y") {
        e.preventDefault();
        redo();
      }

      // Delete element
      if ((e.key === "Delete" || e.key === "Backspace") && selectedElementId) {
        e.preventDefault();
        deleteElement(currentSideIndex, currentPanelIndex, selectedElementId);
      }

      // Duplicate element
      if ((e.ctrlKey || e.metaKey) && e.key === "d" && selectedElementId) {
        e.preventDefault();
        duplicateElement(
          currentSideIndex,
          currentPanelIndex,
          selectedElementId,
        );
      }

      // Layer shortcuts
      if (selectedElementId) {
        // Bring to front: Ctrl+Shift+]
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "]") {
          e.preventDefault();
          bringToFront(currentSideIndex, currentPanelIndex, selectedElementId);
        }
        // Send to back: Ctrl+Shift+[
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "[") {
          e.preventDefault();
          sendToBack(currentSideIndex, currentPanelIndex, selectedElementId);
        }
        // Bring forward: Ctrl+]
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key === "]") {
          e.preventDefault();
          bringForward(currentSideIndex, currentPanelIndex, selectedElementId);
        }
        // Send backward: Ctrl+[
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key === "[") {
          e.preventDefault();
          sendBackward(currentSideIndex, currentPanelIndex, selectedElementId);
        }
      }

      // Move with arrow keys
      if (
        selectedElementId &&
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const panel =
          currentTemplate?.sides[currentSideIndex]?.panels[currentPanelIndex];
        const element = panel?.elements.find(
          (el) => el.id === selectedElementId,
        );
        if (element) {
          switch (e.key) {
            case "ArrowUp":
              updateElement(
                currentSideIndex,
                currentPanelIndex,
                selectedElementId,
                { y: (element.y || 0) - step },
              );
              break;
            case "ArrowDown":
              updateElement(
                currentSideIndex,
                currentPanelIndex,
                selectedElementId,
                { y: (element.y || 0) + step },
              );
              break;
            case "ArrowLeft":
              updateElement(
                currentSideIndex,
                currentPanelIndex,
                selectedElementId,
                { x: (element.x || 0) - step },
              );
              break;
            case "ArrowRight":
              updateElement(
                currentSideIndex,
                currentPanelIndex,
                selectedElementId,
                { x: (element.x || 0) + step },
              );
              break;
          }
        }
      }

      // Escape to deselect
      if (e.key === "Escape") {
        selectElement(null);
      }

      // Copy element: Ctrl+C
      if ((e.ctrlKey || e.metaKey) && e.key === "c" && selectedElementId) {
        e.preventDefault();
        copyElement(currentSideIndex, currentPanelIndex, selectedElementId);
      }

      // Paste element: Ctrl+V
      if ((e.ctrlKey || e.metaKey) && e.key === "v") {
        e.preventDefault();
        pasteElement(currentSideIndex, currentPanelIndex);
      }

      // Zoom shortcuts
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "=" || e.key === "+") {
          e.preventDefault();
          setZoom(Math.min(200, Math.round((zoom + 10) * 10) / 10));
        }
        if (e.key === "-") {
          e.preventDefault();
          setZoom(Math.max(25, Math.round((zoom - 10) * 10) / 10));
        }
        if (e.key === "0") {
          e.preventDefault();
          setZoom(100);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    undo,
    redo,
    selectedElementId,
    currentSideIndex,
    currentPanelIndex,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    deleteElement,
    duplicateElement,
    updateElement,
    selectElement,
    zoom,
    setZoom,
    copyElement,
    pasteElement,
    currentTemplate,
  ]);

  if (!currentTemplate) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Aucun modele selectionne</p>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col bg-background overflow-hidden">
      <EditorToolbar
        onBack={onBack}
        onExport={() => setShowExportDialog(true)}
        showPageNavigator={showPageNavigator}
        onTogglePageNavigator={() => setShowPageNavigator(!showPageNavigator)}
      />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <ElementsSidebar />
        <EditorCanvas />
        <PropertiesPanel />
      </div>

      {showPageNavigator && <PageNavigator />}

      <ExportDialog
        open={showExportDialog}
        onOpenChange={setShowExportDialog}
      />
    </div>
  );
}
