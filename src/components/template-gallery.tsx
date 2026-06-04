"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  documentFormats,
  PANEL_HEIGHT,
  PANEL_WIDTH,
  templateCategories,
  templates as staticTemplates,
  type BrochureTemplate,
  type DocumentFormat,
} from "@/lib/templates";
import {
  Briefcase,
  Calendar,
  Columns2,
  Columns3,
  CreditCard,
  File,
  FileText,
  GraduationCap,
  Grid,
  Home,
  LayoutGrid,
  Mail,
  Newspaper,
  Plus,
  Scroll,
  Search,
  Smartphone,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useSession } from "@/lib/auth-client";
import { ModeSelectionDialog, type PageMode } from "./mode-selection-dialog";
import { TemplateCard } from "./template-card";

interface TemplateGalleryProps {
  onSelectTemplate: (template: BrochureTemplate) => void;
}

const categoryIcons: Record<string, React.ReactNode> = {
  all: <Grid className="w-4 h-4" />,
  school: <GraduationCap className="w-4 h-4" />,
  business: <Briefcase className="w-4 h-4" />,
  event: <Calendar className="w-4 h-4" />,
  "real-estate": <Home className="w-4 h-4" />,
  restaurant: <UtensilsCrossed className="w-4 h-4" />,
};

const formatIcons: Record<string, React.ReactNode> = {
  "trifold-a4": <Columns3 className="w-5 h-5" />,
  "bifold-a4": <Columns2 className="w-5 h-5" />,
  "quadfold-a4": <LayoutGrid className="w-5 h-5" />,
  "single-a4": <FileText className="w-5 h-5" />,
  "single-a5": <File className="w-5 h-5" />,
  "single-a6": <Smartphone className="w-5 h-5" />,
  "business-card": <CreditCard className="w-5 h-5" />,
  postcard: <Mail className="w-5 h-5" />,
  "flyer-a5": <Newspaper className="w-5 h-5" />,
  "flyer-dl": <Scroll className="w-5 h-5" />,
};

export function TemplateGallery({ onSelectTemplate }: TemplateGalleryProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [previewTemplate, setPreviewTemplate] =
    useState<BrochureTemplate | null>(null);
  const [showFormatDialog, setShowFormatDialog] = useState(false);
  const [showModeDialog, setShowModeDialog] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<DocumentFormat | null>(
    null,
  );
  const [templates, setTemplates] = useState<BrochureTemplate[]>(staticTemplates);

  // Handler for template selection with auth check
  const handleSelectTemplate = useCallback(
    (template: BrochureTemplate) => {
      if (!session) {
        // Redirect to login modal (intercepted route)
        router.push("/auth/login");
        return;
      }
      onSelectTemplate(template);
    },
    [session, onSelectTemplate, router]
  );

  // Handler for creating blank template with auth check
  const handleCreateBlank = useCallback(() => {
    if (!session) {
      // Redirect to login modal
      router.push("/auth/login");
      return;
    }
    setShowFormatDialog(true);
  }, [session, router]);

  // Fetch templates from database on mount
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const response = await fetch("/api/templates");
        if (response.ok) {
          const data = await response.json();
          setTemplates(data.templates || staticTemplates);
        } else {
          // Fallback to static templates if API fails
          setTemplates(staticTemplates);
        }
      } catch (error) {
        console.error("Failed to fetch templates from database:", error);
        // Use static templates as fallback
        setTemplates(staticTemplates);
      }
    };

    fetchTemplates();
  }, []);

  const createBlankTemplate = useCallback(
    (
      formatId: DocumentFormat = "trifold-a4",
      mode: PageMode = "recto-verso",
    ): BrochureTemplate => {
      const formatConfig =
        documentFormats.find((f) => f.id === formatId) || documentFormats[0];

      const createPanels = (count: number, sidePrefix: string) => {
        const panelNames =
          count === 1
            ? [sidePrefix === "front" ? "Page principale" : "Verso"]
            : count === 2
              ? [
                  sidePrefix === "front" ? "Page gauche" : "Dos gauche",
                  sidePrefix === "front" ? "Page droite" : "Dos droit",
                ]
              : count === 3
                ? ["Interieur Gauche", "Interieur Centre", "Couverture"]
                : ["Volet 1", "Volet 2", "Volet 3", "Volet 4"];

        return panelNames.map((name, i) => ({
          id: uuidv4(),
          name: sidePrefix === "back" && count > 1 ? `Dos ${i + 1}` : name,
          elements: [],
          backgroundColor: "#FFFFFF",
        }));
      };

      const sides = [];

      // Mode simple: un seul recto
      if (mode === "simple") {
        sides.push({
          id: "front",
          name: "Page",
          panels: createPanels(formatConfig.panelsPerSide, "front"),
        });
      }
      // Mode recto-verso: deux faces fixes
      else if (mode === "recto-verso") {
        sides.push({
          id: "front",
          name: "Recto",
          panels: createPanels(formatConfig.panelsPerSide, "front"),
        });
        sides.push({
          id: "back",
          name: "Verso",
          panels: createPanels(formatConfig.panelsPerSide, "back"),
        });
      }
      // Mode pages: une page initiale, extensible
      else {
        sides.push({
          id: "page-1",
          name: "Page 1",
          panels: createPanels(formatConfig.panelsPerSide, "front"),
        });
      }

      return {
        id: uuidv4(),
        name: `Nouveau ${formatConfig.name}`,
        description: formatConfig.description,
        category: "custom",
        thumbnail: "",
        format: formatId,
        primaryColor: "#3B82F6",
        secondaryColor: "#F59E0B",
        accentColor: "#10B981",
        sides,
      };
    },
    [],
  );

  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      const matchesSearch =
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        activeCategory === "all" || template.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, activeCategory]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-primary/80 text-primary-foreground">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-secondary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm mb-6">
              <Sparkles className="w-4 h-4 text-secondary" />
              <span className="text-sm font-medium">
                Studio de creation graphique
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-4">Creaprint</h1>
            <p className="text-xl md:text-2xl text-primary-foreground/80 mb-4 max-w-2xl mx-auto">
              Creez des depliants, flyers, cartes de visite et plus
            </p>
            <p className="text-sm text-primary-foreground/60 mb-8">
              <FileText className="w-4 h-4 inline mr-1" />
              {documentFormats.length} formats disponibles
            </p>

            {/* Search Bar */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Rechercher un modele..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-6 text-lg bg-white text-foreground border-0 shadow-xl rounded-xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Filters */}
        <div className="flex flex-wrap gap-3 mb-10">
          {templateCategories.map((category) => (
            <Button
              key={category.id}
              variant={activeCategory === category.id ? "default" : "outline"}
              onClick={() => setActiveCategory(category.id)}
              className="gap-2"
            >
              {categoryIcons[category.id]}
              {category.name}
            </Button>
          ))}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between mb-8">
          <p className="text-muted-foreground">
            <span className="font-semibold text-foreground">
              {filteredTemplates.length}
            </span>{" "}
            modeles disponibles
          </p>
          <Button
            variant="outline"
            className="gap-2"
            onClick={handleCreateBlank}
          >
            <Plus className="w-4 h-4" />
            Creer depuis zero
          </Button>
        </div>

        {/* Template Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={handleSelectTemplate}
              onPreview={setPreviewTemplate}
            />
          ))}
        </div>

        {filteredTemplates.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
              <Search className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Aucun modele trouve</h3>
            <p className="text-muted-foreground">
              Essayez de modifier vos criteres de recherche
            </p>
          </div>
        )}
      </div>

      {/* Preview Dialog */}
      <Dialog
        open={!!previewTemplate}
        onOpenChange={() => setPreviewTemplate(null)}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>{previewTemplate?.name}</DialogTitle>
            <DialogDescription>
              Depliant tri-fold - 6 panneaux (3 recto + 3 verso)
            </DialogDescription>
          </DialogHeader>
          {previewTemplate && (
            <div className="space-y-6">
              <div className="aspect-video relative rounded-lg overflow-hidden bg-muted">
                {previewTemplate.thumbnail.startsWith("http") ? (
                  <Image
                    src={previewTemplate.thumbnail}
                    alt={previewTemplate.name}
                    fill
                    className="object-contain"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center"
                    style={{ backgroundColor: previewTemplate.primaryColor }}
                  >
                    <span className="text-6xl font-bold text-white/50">
                      {previewTemplate.name}
                    </span>
                  </div>
                )}
              </div>

              {/* Mini preview of all panels */}
              <div className="space-y-4">
                {previewTemplate.sides.map((side) => (
                  <div key={side.id}>
                    <h4 className="font-medium mb-2">{side.name}</h4>
                    <div className="flex rounded-lg overflow-hidden shadow-md">
                      {side.panels.map((panel) => (
                        <div
                          key={panel.id}
                          className="flex-1 border-r last:border-r-0 border-gray-200"
                          style={{
                            backgroundColor: panel.backgroundColor,
                            aspectRatio: `${PANEL_WIDTH}/${PANEL_HEIGHT}`,
                            minHeight: 80,
                          }}
                        >
                          <div
                            className="p-2 text-[8px] truncate"
                            style={{
                              color:
                                panel.backgroundColor === "#FFFFFF" ||
                                panel.backgroundColor === "#F9FAFB" ||
                                panel.backgroundColor === "#F3F4F6"
                                  ? "#333"
                                  : "#fff",
                            }}
                          >
                            {panel.name}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-muted-foreground text-sm">
                    {previewTemplate.description}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Palette de couleurs</h4>
                  <div className="flex gap-2">
                    <div className="text-center">
                      <div
                        className="w-10 h-10 rounded-lg shadow-inner"
                        style={{
                          backgroundColor: previewTemplate.primaryColor,
                        }}
                      />
                      <span className="text-[10px] text-muted-foreground">
                        Primaire
                      </span>
                    </div>
                    <div className="text-center">
                      <div
                        className="w-10 h-10 rounded-lg shadow-inner"
                        style={{
                          backgroundColor: previewTemplate.secondaryColor,
                        }}
                      />
                      <span className="text-[10px] text-muted-foreground">
                        Secondaire
                      </span>
                    </div>
                    <div className="text-center">
                      <div
                        className="w-10 h-10 rounded-lg shadow-inner"
                        style={{ backgroundColor: previewTemplate.accentColor }}
                      />
                      <span className="text-[10px] text-muted-foreground">
                        Accent
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  className="flex-1"
                  onClick={() => {
                    handleSelectTemplate(previewTemplate);
                    setPreviewTemplate(null);
                  }}
                >
                  Utiliser ce modele
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPreviewTemplate(null)}
                >
                  Fermer
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Format Selection Dialog */}
      <Dialog open={showFormatDialog} onOpenChange={setShowFormatDialog}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Choisir un format</DialogTitle>
            <DialogDescription>
              Selectionnez le format de document que vous souhaitez creer
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
            {documentFormats.map((format) => (
              <button
                key={format.id}
                className="p-4 border rounded-lg hover:border-primary hover:bg-accent/50 transition-all text-left group"
                onClick={() => {
                  setSelectedFormat(format.id);
                  setShowFormatDialog(false);
                  setShowModeDialog(true);
                }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    {formatIcons[format.id]}
                  </div>
                  <div>
                    <h4 className="font-semibold">{format.name}</h4>
                    <p className="text-xs text-muted-foreground">
                      {format.description}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  {format.panelsPerSide} volet
                  {format.panelsPerSide > 1 ? "s" : ""}
                </div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Mode Selection Dialog */}
      <ModeSelectionDialog
        open={showModeDialog}
        onOpenChange={setShowModeDialog}
        formatName={
          documentFormats.find((f) => f.id === selectedFormat)?.name || ""
        }
        onModeSelected={(mode) => {
          if (selectedFormat) {
            onSelectTemplate(createBlankTemplate(selectedFormat, mode));
          }
          setShowModeDialog(false);
          setSelectedFormat(null);
        }}
      />
    </div>
  );
}
