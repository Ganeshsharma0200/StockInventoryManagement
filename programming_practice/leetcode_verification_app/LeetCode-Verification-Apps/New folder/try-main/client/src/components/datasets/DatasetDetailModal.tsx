import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDataset } from "@/hooks/useDataset";
import { Dataset } from "@shared/schema";
import { BarChart2, Database, Calendar, Info, Table } from "lucide-react";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

interface DatasetDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  datasetId: number;
  onUpdate: (data: Partial<Dataset>) => Promise<void>;
}

export default function DatasetDetailModal({
  open,
  onOpenChange,
  datasetId,
  onUpdate,
}: DatasetDetailModalProps) {
  const { dataset, insights, visualizations, isLoading } = useDataset(datasetId);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Update form values when dataset changes
  useEffect(() => {
    if (dataset) {
      setName(dataset.name);
      setDescription(dataset.description || "");
    }
  }, [dataset]);

  const handleUpdate = async () => {
    if (!dataset) return;

    setIsUpdating(true);
    try {
      await onUpdate({
        name,
        description: description || undefined,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Format dates for display
  const formatDate = (date: Date) => {
    return format(new Date(date), "MMM d, yyyy 'at' h:mm a");
  };

  // Get data quality metrics
  const getDataQualityMetrics = () => {
    if (dataset?.dataQuality) {
      return dataset.dataQuality as any;
    }
    return null;
  };

  const dataQuality = getDataQualityMetrics();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-xl">Dataset Details</DialogTitle>
          <DialogDescription>View and manage your dataset</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="data">Data Preview</TabsTrigger>
            <TabsTrigger value="edit">Edit Details</TabsTrigger>
          </TabsList>

          <ScrollArea className="flex-1">
            <TabsContent value="overview" className="space-y-6 p-1">
              {isLoading ? (
                <div className="space-y-6">
                  <Skeleton className="h-10 w-1/2" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-full" />
                  
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <Skeleton className="h-40 w-full" />
                    <Skeleton className="h-40 w-full" />
                  </div>
                </div>
              ) : dataset ? (
                <>
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold flex items-center">
                      <Database className="mr-2" size={18} />
                      {dataset.name}
                    </h3>
                    {dataset.description && (
                      <p className="text-neutral-600">{dataset.description}</p>
                    )}
                    <div className="flex flex-wrap gap-4 text-sm text-neutral-500 mt-2">
                      <div className="flex items-center">
                        <Calendar className="mr-1" size={14} />
                        Created: {formatDate(dataset.created)}
                      </div>
                      <div className="flex items-center">
                        <Calendar className="mr-1" size={14} />
                        Last Modified: {formatDate(dataset.lastModified)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    {/* Data Quality Card */}
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Data Quality</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {dataQuality ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">Overall Score</span>
                              <span className="font-semibold text-lg">{dataQuality.overallScore}%</span>
                            </div>
                            
                            {["completeness", "consistency", "uniqueness", "accuracy"].map((metric) => {
                              if (dataQuality[metric] !== undefined) {
                                return (
                                  <div key={metric} className="space-y-1">
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm capitalize">{metric}</span>
                                      <span className="text-sm">{dataQuality[metric]}%</span>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full bg-neutral-100">
                                      <div
                                        className={`h-1.5 rounded-full ${
                                          dataQuality[metric] >= 80
                                            ? "bg-green-500"
                                            : dataQuality[metric] >= 60
                                            ? "bg-yellow-500"
                                            : "bg-red-500"
                                        }`}
                                        style={{ width: `${dataQuality[metric]}%` }}
                                      ></div>
                                    </div>
                                  </div>
                                );
                              }
                              return null;
                            })}
                          </div>
                        ) : (
                          <div className="flex items-center justify-center py-4 text-neutral-500">
                            <Info className="mr-2" size={16} />
                            <span>No quality metrics available</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    {/* Stats Card */}
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Dataset Stats</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-neutral-50 p-3 rounded-md">
                              <div className="text-sm text-neutral-500">Data Points</div>
                              <div className="text-xl font-semibold">
                                {Array.isArray(dataset.data) ? dataset.data.length.toLocaleString() : "N/A"}
                              </div>
                            </div>
                            <div className="bg-neutral-50 p-3 rounded-md">
                              <div className="text-sm text-neutral-500">Fields</div>
                              <div className="text-xl font-semibold">
                                {Array.isArray(dataset.data) && dataset.data.length > 0
                                  ? Object.keys(dataset.data[0]).length
                                  : "N/A"}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-sm text-neutral-500">Insights</span>
                              <span className="text-sm font-medium">
                                {insights ? insights.length : 0}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-neutral-500">Visualizations</span>
                              <span className="text-sm font-medium">
                                {visualizations ? visualizations.length : 0}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Featured Visualizations or Insights could go here */}
                </>
              ) : (
                <div className="flex items-center justify-center p-8 text-neutral-500">
                  Dataset not found
                </div>
              )}
            </TabsContent>

            <TabsContent value="data" className="p-1">
              {isLoading ? (
                <Skeleton className="h-96 w-full" />
              ) : dataset && Array.isArray(dataset.data) && dataset.data.length > 0 ? (
                <div className="border rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                      <thead className="bg-neutral-50">
                        <tr>
                          {Object.keys(dataset.data[0]).map((key) => (
                            <th
                              key={key}
                              className="px-4 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider"
                            >
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-neutral-200">
                        {dataset.data.slice(0, 10).map((row, rowIndex) => (
                          <tr key={rowIndex}>
                            {Object.values(row).map((value, valueIndex) => (
                              <td
                                key={valueIndex}
                                className="px-4 py-3 whitespace-nowrap text-sm text-neutral-600"
                              >
                                {value !== null && value !== undefined
                                  ? typeof value === "object"
                                    ? JSON.stringify(value)
                                    : String(value)
                                  : "-"}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {dataset.data.length > 10 && (
                    <div className="px-4 py-3 bg-neutral-50 text-sm text-neutral-500">
                      Showing 10 of {dataset.data.length} rows
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 text-neutral-500">
                  <Table className="h-12 w-12 text-neutral-300 mb-4" />
                  <p className="text-lg font-medium">No data preview available</p>
                  <p className="text-sm mt-1">
                    The dataset may be empty or in an unsupported format for preview
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="edit" className="space-y-4 p-1">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Dataset Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter dataset name"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter dataset description"
                    rows={4}
                  />
                </div>

                <div className="flex justify-end">
                  <Button disabled={isUpdating} onClick={handleUpdate}>
                    {isUpdating ? "Updating..." : "Update Details"}
                  </Button>
                </div>
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
