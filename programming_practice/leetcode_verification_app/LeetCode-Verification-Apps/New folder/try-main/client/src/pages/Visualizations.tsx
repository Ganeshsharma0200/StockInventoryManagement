import { useState } from "react";
import { useDatasets } from "@/hooks/useDataset";
import { useVisualization } from "@/hooks/useVisualization";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, BarChart2, Plus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import VisualizationCard from "@/components/visualizations/VisualizationCard";
import VisualizationCreator from "@/components/visualizations/VisualizationCreator";
import { Skeleton } from "@/components/ui/skeleton";

export default function Visualizations() {
  const { datasets } = useDatasets();
  const { visualizations, isLoading, createVisualization, deleteVisualization } = useVisualization();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDataset, setSelectedDataset] = useState<string>("all");
  const [creatorOpen, setCreatorOpen] = useState(false);

  // Filter visualizations based on search query and selected dataset
  const filteredVisualizations = visualizations?.filter((viz) => {
    const matchesSearch = viz.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDataset = selectedDataset === "all" || viz.datasetId.toString() === selectedDataset;
    return matchesSearch && matchesDataset;
  });

  // Group visualizations by recent and all
  const recentVisualizations = filteredVisualizations
    ?.sort((a, b) => new Date(b.created).getTime() - new Date(a.created).getTime())
    .slice(0, 6);

  return (
    <main className="flex-1 overflow-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-800">Visualizations</h1>
        <p className="text-neutral-500">Create and explore visual representations of your data</p>
      </div>

      {/* Actions bar */}
      <div className="flex flex-col sm:flex-row justify-between mb-6 gap-4">
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:max-w-2xl">
          <div className="relative w-full">
            <Input
              type="text"
              placeholder="Search visualizations..."
              className="pl-10 pr-4 py-2"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" size={18} />
          </div>

          <Select value={selectedDataset} onValueChange={setSelectedDataset}>
            <SelectTrigger className="w-full sm:w-64">
              <SelectValue placeholder="Filter by dataset" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Datasets</SelectItem>
              {datasets?.map((dataset) => (
                <SelectItem key={dataset.id} value={dataset.id.toString()}>
                  {dataset.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          className="text-white bg-primary hover:bg-blue-600 px-4 py-2 rounded-lg text-sm font-medium"
          onClick={() => setCreatorOpen(true)}
        >
          <BarChart2 className="mr-2" size={18} />
          Create Visualization
        </Button>
      </div>

      {/* Tabs for visualization organization */}
      <Tabs defaultValue="recent" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="recent">Recent Visualizations</TabsTrigger>
          <TabsTrigger value="all">All Visualizations</TabsTrigger>
        </TabsList>

        <TabsContent value="recent">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6)
                .fill(0)
                .map((_, index) => (
                  <Card key={index} className="rounded-xl shadow-sm">
                    <CardContent className="p-6">
                      <Skeleton className="h-40 w-full rounded-md mb-4" />
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : recentVisualizations && recentVisualizations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentVisualizations.map((visualization) => (
                <VisualizationCard
                  key={visualization.id}
                  visualization={visualization}
                  datasetName={
                    datasets?.find((ds) => ds.id === visualization.datasetId)?.name || "Unknown Dataset"
                  }
                  onDelete={() => deleteVisualization(visualization.id)}
                />
              ))}
            </div>
          ) : (
            <Card className="rounded-xl shadow-sm text-center p-12">
              <CardContent>
                <div className="flex flex-col items-center justify-center text-neutral-500">
                  <BarChart2 className="h-12 w-12 mb-4 text-neutral-300" />
                  <h3 className="text-lg font-medium mb-2">No recent visualizations</h3>
                  <p className="mb-6">Create your first visualization to start exploring your data</p>
                  <Button
                    className="text-white bg-primary hover:bg-blue-600"
                    onClick={() => setCreatorOpen(true)}
                  >
                    <Plus className="mr-2" size={16} />
                    Create Visualization
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="all">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(9)
                .fill(0)
                .map((_, index) => (
                  <Card key={index} className="rounded-xl shadow-sm">
                    <CardContent className="p-6">
                      <Skeleton className="h-40 w-full rounded-md mb-4" />
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : filteredVisualizations && filteredVisualizations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVisualizations.map((visualization) => (
                <VisualizationCard
                  key={visualization.id}
                  visualization={visualization}
                  datasetName={
                    datasets?.find((ds) => ds.id === visualization.datasetId)?.name || "Unknown Dataset"
                  }
                  onDelete={() => deleteVisualization(visualization.id)}
                />
              ))}
            </div>
          ) : (
            <Card className="rounded-xl shadow-sm text-center p-12">
              <CardContent>
                <div className="flex flex-col items-center justify-center text-neutral-500">
                  <Search className="h-12 w-12 mb-4 text-neutral-300" />
                  {searchQuery || selectedDataset !== "all" ? (
                    <>
                      <h3 className="text-lg font-medium mb-2">No matching visualizations</h3>
                      <p className="mb-6">Try adjusting your search or filter criteria</p>
                      <div className="flex space-x-4">
                        {searchQuery && (
                          <Button variant="outline" onClick={() => setSearchQuery("")}>
                            Clear Search
                          </Button>
                        )}
                        {selectedDataset !== "all" && (
                          <Button variant="outline" onClick={() => setSelectedDataset("all")}>
                            Clear Filter
                          </Button>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <h3 className="text-lg font-medium mb-2">No visualizations found</h3>
                      <p className="mb-6">Create your first visualization to start exploring your data</p>
                      <Button
                        className="text-white bg-primary hover:bg-blue-600"
                        onClick={() => setCreatorOpen(true)}
                      >
                        <Plus className="mr-2" size={16} />
                        Create Visualization
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Visualization Creator Modal */}
      <VisualizationCreator
        open={creatorOpen}
        onOpenChange={setCreatorOpen}
        onSave={createVisualization}
        datasets={datasets || []}
      />
    </main>
  );
}
