import { useState } from "react";
import { useDatasets } from "@/hooks/useDataset";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Upload, Plus } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DatasetCard from "@/components/datasets/DatasetCard";
import DatasetUploadModal from "@/components/datasets/DatasetUploadModal";
import DatasetDetailModal from "@/components/datasets/DatasetDetailModal";
import { Skeleton } from "@/components/ui/skeleton";

export default function DataSets() {
  const { datasets, isLoading, createDataset, updateDataset, deleteDataset } = useDatasets();
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState<number | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Filter datasets based on search query
  const filteredDatasets = datasets?.filter(
    (dataset) =>
      dataset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (dataset.description && dataset.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Group datasets by recent and all
  const recentDatasets = filteredDatasets
    ?.sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime())
    .slice(0, 6);

  const handleOpenDataset = (datasetId: number) => {
    setSelectedDataset(datasetId);
    setDetailModalOpen(true);
  };

  const handleCreateDataset = async (data: any) => {
    await createDataset(data);
    setUploadModalOpen(false);
  };

  return (
    <main className="flex-1 overflow-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-800">Data Sets</h1>
        <p className="text-neutral-500">Manage and analyze your design data</p>
      </div>

      {/* Actions bar */}
      <div className="flex flex-col sm:flex-row justify-between mb-6 gap-4">
        <div className="relative w-full sm:max-w-md">
          <Input
            type="text"
            placeholder="Search datasets..."
            className="pl-10 pr-4 py-2"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" size={18} />
        </div>

        <Button
          className="text-white bg-primary hover:bg-blue-600 px-4 py-2 rounded-lg text-sm font-medium"
          onClick={() => setUploadModalOpen(true)}
        >
          <Upload className="mr-2" size={18} />
          Upload Dataset
        </Button>
      </div>

      {/* Tabs for dataset organization */}
      <Tabs defaultValue="recent" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="recent">Recent Datasets</TabsTrigger>
          <TabsTrigger value="all">All Datasets</TabsTrigger>
        </TabsList>

        <TabsContent value="recent">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6)
                .fill(0)
                .map((_, index) => (
                  <Card key={index} className="rounded-xl shadow-sm">
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full mb-6" />
                      <div className="flex justify-between">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-4 w-1/4" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : recentDatasets && recentDatasets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentDatasets.map((dataset) => (
                <DatasetCard
                  key={dataset.id}
                  dataset={dataset}
                  onClick={() => handleOpenDataset(dataset.id)}
                  onDelete={() => deleteDataset(dataset.id)}
                />
              ))}
            </div>
          ) : (
            <Card className="rounded-xl shadow-sm text-center p-12">
              <CardContent>
                <div className="flex flex-col items-center justify-center text-neutral-500">
                  <Upload className="h-12 w-12 mb-4 text-neutral-300" />
                  <h3 className="text-lg font-medium mb-2">No recent datasets</h3>
                  <p className="mb-6">Upload your first dataset to start analyzing your design data</p>
                  <Button
                    className="text-white bg-primary hover:bg-blue-600"
                    onClick={() => setUploadModalOpen(true)}
                  >
                    <Plus className="mr-2" size={16} />
                    Create Dataset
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
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full mb-6" />
                      <div className="flex justify-between">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-4 w-1/4" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : filteredDatasets && filteredDatasets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDatasets.map((dataset) => (
                <DatasetCard
                  key={dataset.id}
                  dataset={dataset}
                  onClick={() => handleOpenDataset(dataset.id)}
                  onDelete={() => deleteDataset(dataset.id)}
                />
              ))}
            </div>
          ) : (
            <Card className="rounded-xl shadow-sm text-center p-12">
              <CardContent>
                <div className="flex flex-col items-center justify-center text-neutral-500">
                  <Search className="h-12 w-12 mb-4 text-neutral-300" />
                  {searchQuery ? (
                    <>
                      <h3 className="text-lg font-medium mb-2">No matching datasets</h3>
                      <p className="mb-6">Try adjusting your search query</p>
                      <Button variant="outline" onClick={() => setSearchQuery("")}>
                        Clear Search
                      </Button>
                    </>
                  ) : (
                    <>
                      <h3 className="text-lg font-medium mb-2">No datasets found</h3>
                      <p className="mb-6">Upload your first dataset to start analyzing your design data</p>
                      <Button
                        className="text-white bg-primary hover:bg-blue-600"
                        onClick={() => setUploadModalOpen(true)}
                      >
                        <Plus className="mr-2" size={16} />
                        Create Dataset
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Upload Dataset Modal */}
      <DatasetUploadModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
        onUpload={handleCreateDataset}
      />

      {/* Dataset Detail Modal */}
      {selectedDataset && (
        <DatasetDetailModal
          open={detailModalOpen}
          onOpenChange={setDetailModalOpen}
          datasetId={selectedDataset}
          onUpdate={(data) => updateDataset({ id: selectedDataset, ...data })}
        />
      )}
    </main>
  );
}
