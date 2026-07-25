import { useState } from "react";
import { useDatasets } from "@/hooks/useDataset";
import { useInsights } from "@/hooks/useInsights";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Zap, Filter, SlidersHorizontal } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import InsightCard from "@/components/insights/InsightCard";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

export default function Insights() {
  const { datasets } = useDatasets();
  const { insights, isLoading, generateInsights, updateInsight, deleteInsight } = useInsights();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDataset, setSelectedDataset] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [confidenceFilter, setConfidenceFilter] = useState<string>("all");
  const { toast } = useToast();

  // Filter insights based on search query, selected dataset, and other filters
  const filteredInsights = insights?.filter((insight) => {
    const matchesSearch =
      insight.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      insight.source.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDataset = selectedDataset === "all" || insight.datasetId.toString() === selectedDataset;
    const matchesType = filterType === "all" || insight.type.toLowerCase() === filterType.toLowerCase();
    const matchesConfidence =
      confidenceFilter === "all" ||
      (confidenceFilter === "high" && insight.confidence >= 80) ||
      (confidenceFilter === "medium" && insight.confidence >= 60 && insight.confidence < 80) ||
      (confidenceFilter === "low" && insight.confidence < 60);
    return matchesSearch && matchesDataset && matchesType && matchesConfidence;
  });

  // Sort insights by confidence (high to low)
  const sortedInsights = filteredInsights?.sort((a, b) => b.confidence - a.confidence);

  const handleGenerateInsights = () => {
    if (selectedDataset === "all") {
      toast({
        title: "Select a dataset",
        description: "Please select a specific dataset to generate insights.",
        variant: "destructive",
      });
      return;
    }

    const datasetId = parseInt(selectedDataset);
    generateInsights(datasetId);
    
    toast({
      title: "Generating insights",
      description: "Our AI is analyzing your data to discover new insights.",
    });
  };

  const handleStarInsight = (id: number, starred: boolean) => {
    updateInsight({ id, starred });
  };

  const handleDeleteInsight = (id: number) => {
    deleteInsight(id);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedDataset("all");
    setFilterType("all");
    setConfidenceFilter("all");
  };

  return (
    <main className="flex-1 overflow-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-800">Insights</h1>
        <p className="text-neutral-500">Discover patterns and trends in your design data</p>
      </div>

      {/* Actions and filters bar */}
      <div className="flex flex-col lg:flex-row justify-between mb-6 gap-4">
        <div className="flex flex-col sm:flex-row gap-4 lg:w-2/3">
          <div className="relative w-full">
            <Input
              type="text"
              placeholder="Search insights..."
              className="pl-10 pr-4 py-2"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" size={18} />
          </div>

          <Select value={selectedDataset} onValueChange={setSelectedDataset}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Dataset" />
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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto">
                <Filter className="mr-2" size={16} />
                Filters
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <div className="p-2">
                <p className="text-sm font-medium mb-2">Insight Type</p>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="trend">Trend</SelectItem>
                    <SelectItem value="correlation">Correlation</SelectItem>
                    <SelectItem value="anomaly">Anomaly</SelectItem>
                    <SelectItem value="pattern">Pattern</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="p-2 pt-0">
                <p className="text-sm font-medium mb-2">Confidence</p>
                <Select value={confidenceFilter} onValueChange={setConfidenceFilter}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Confidence" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="high">High (80%+)</SelectItem>
                    <SelectItem value="medium">Medium (60-79%)</SelectItem>
                    <SelectItem value="low">Low (&lt;60%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DropdownMenuItem asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-center mt-2"
                  onClick={clearFilters}
                >
                  Clear All Filters
                </Button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Button
          className="text-white bg-primary hover:bg-blue-600 px-4 py-2 rounded-lg text-sm font-medium"
          onClick={handleGenerateInsights}
        >
          <Zap className="mr-2" size={18} />
          Generate Insights
        </Button>
      </div>

      {/* Insights Display */}
      {isLoading ? (
        <div className="space-y-4">
          {Array(5)
            .fill(0)
            .map((_, index) => (
              <Card key={index} className="rounded-xl shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-start">
                    <Skeleton className="h-10 w-10 rounded-lg mr-4" />
                    <div className="flex-1">
                      <Skeleton className="h-6 w-1/4 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <div className="flex justify-between">
                        <Skeleton className="h-4 w-1/5" />
                        <Skeleton className="h-8 w-24" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      ) : sortedInsights && sortedInsights.length > 0 ? (
        <div className="space-y-4">
          {sortedInsights.map((insight) => (
            <InsightCard
              key={insight.id}
              insight={insight}
              datasetName={
                datasets?.find((ds) => ds.id === insight.datasetId)?.name || "Unknown Dataset"
              }
              onStar={() => handleStarInsight(insight.id, !insight.starred)}
              onDelete={() => handleDeleteInsight(insight.id)}
            />
          ))}
        </div>
      ) : (
        <Card className="rounded-xl shadow-sm text-center p-12">
          <CardContent>
            <div className="flex flex-col items-center justify-center text-neutral-500">
              <SlidersHorizontal className="h-12 w-12 mb-4 text-neutral-300" />
              {searchQuery || selectedDataset !== "all" || filterType !== "all" || confidenceFilter !== "all" ? (
                <>
                  <h3 className="text-lg font-medium mb-2">No matching insights</h3>
                  <p className="mb-6">Try adjusting your search or filter criteria</p>
                  <Button variant="outline" onClick={clearFilters}>
                    Clear All Filters
                  </Button>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-medium mb-2">No insights found</h3>
                  <p className="mb-6">Select a dataset and generate insights to start discovering patterns</p>
                  <Button
                    className="text-white bg-primary hover:bg-blue-600"
                    onClick={handleGenerateInsights}
                  >
                    <Zap className="mr-2" size={16} />
                    Generate Insights
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
