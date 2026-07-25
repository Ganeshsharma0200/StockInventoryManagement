import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dataset, Visualization } from "@shared/schema";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart2,
  LineChart,
  PieChart,
  ArrowRight,
  Calculator,
  RefreshCw,
  EyeOff,
  LucideIcon,
} from "lucide-react";
import Chart from "chart.js/auto";
import { useRef, useEffect } from "react";
import { useForm } from "react-hook-form";

interface VisualizationCreatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (visualization: any) => Promise<void>;
  datasets: Dataset[];
}

// Chart type options
const chartTypes = [
  { id: "bar", name: "Bar Chart", icon: BarChart2 },
  { id: "line", name: "Line Chart", icon: LineChart },
  { id: "pie", name: "Pie Chart", icon: PieChart },
  { id: "doughnut", name: "Doughnut Chart", icon: PieChart },
  { id: "radar", name: "Radar Chart", icon: Calculator },
  { id: "polarArea", name: "Polar Area Chart", icon: RefreshCw },
];

export default function VisualizationCreator({
  open,
  onOpenChange,
  onSave,
  datasets,
}: VisualizationCreatorProps) {
  const [step, setStep] = useState<"dataset" | "type" | "config" | "preview">("dataset");
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>("");
  const [chartType, setChartType] = useState<string>("");
  const [fields, setFields] = useState<string[]>([]);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [previewConfig, setPreviewConfig] = useState<any>(null);
  const [isCreating, setIsCreating] = useState(false);
  const previewChartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);
  const { toast } = useToast();

  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm({
    defaultValues: {
      name: "",
      labelField: "",
    }
  });

  const visualizationName = watch("name");
  const labelField = watch("labelField");

  // Handle dataset selection
  const handleDatasetSelect = (datasetId: string) => {
    const dataset = datasets.find(d => d.id.toString() === datasetId);
    setSelectedDatasetId(datasetId);
    
    if (dataset) {
      setSelectedDataset(dataset);
      
      // Extract fields from dataset
      if (Array.isArray(dataset.data) && dataset.data.length > 0) {
        const extractedFields = Object.keys(dataset.data[0]);
        setFields(extractedFields);
      } else {
        setFields([]);
      }
      
      setStep("type");
    }
  };

  // Handle chart type selection
  const handleChartTypeSelect = (type: string) => {
    setChartType(type);
    setStep("config");
  };

  // Toggle field selection
  const toggleFieldSelection = (field: string) => {
    if (selectedFields.includes(field)) {
      setSelectedFields(selectedFields.filter(f => f !== field));
    } else {
      setSelectedFields([...selectedFields, field]);
    }
  };

  // Generate preview
  const generatePreview = () => {
    if (!selectedDataset || !chartType || selectedFields.length === 0 || !labelField) {
      toast({
        title: "Incomplete configuration",
        description: "Please select all required fields to generate a preview.",
        variant: "destructive"
      });
      return;
    }

    try {
      // Extract data for visualization
      const data = Array.isArray(selectedDataset.data) ? selectedDataset.data : [];
      const labels = data.map(item => item[labelField]);
      
      // Generate datasets for the chart
      const datasets = selectedFields.map((field, index) => {
        // Generate a color based on index
        const colors = [
          'rgba(59, 130, 246, 0.7)', // blue
          'rgba(16, 185, 129, 0.7)', // green
          'rgba(139, 92, 246, 0.7)', // purple
          'rgba(245, 158, 11, 0.7)', // yellow
          'rgba(239, 68, 68, 0.7)', // red
          'rgba(14, 165, 233, 0.7)', // sky
        ];
        
        const color = colors[index % colors.length];
        const borderColor = color.replace('0.7', '1');
        
        return {
          label: field,
          data: data.map(item => item[field]),
          backgroundColor: ['pie', 'doughnut', 'polarArea'].includes(chartType) 
            ? labels.map((_, i) => colors[i % colors.length])
            : color,
          borderColor: ['pie', 'doughnut', 'polarArea'].includes(chartType)
            ? 'rgba(255, 255, 255, 0.8)'
            : borderColor,
          borderWidth: 1,
        };
      });

      // Create chart configuration
      const config = {
        type: chartType,
        data: {
          labels,
          datasets,
        },
        options: {
          responsive: true,
          plugins: {
            legend: {
              position: 'top' as const,
            },
            title: {
              display: true,
              text: visualizationName || 'Chart Preview',
            },
          },
        },
      };

      setPreviewConfig(config);
      setStep("preview");
    } catch (error) {
      console.error("Error generating preview:", error);
      toast({
        title: "Error",
        description: "Failed to generate visualization preview. Please try with different settings.",
        variant: "destructive"
      });
    }
  };

  // Create visualization
  const handleCreateVisualization = async () => {
    if (!selectedDataset || !chartType || !previewConfig || !visualizationName) {
      toast({
        title: "Incomplete configuration",
        description: "Please complete all the steps to create a visualization.",
        variant: "destructive"
      });
      return;
    }

    setIsCreating(true);
    try {
      await onSave({
        name: visualizationName,
        type: chartType,
        config: previewConfig,
        datasetId: selectedDataset.id,
      });
      
      toast({
        title: "Success",
        description: "Visualization has been created successfully.",
      });
      
      // Reset form and state
      reset();
      setSelectedDataset(null);
      setSelectedDatasetId("");
      setChartType("");
      setFields([]);
      setSelectedFields([]);
      setPreviewConfig(null);
      setStep("dataset");
      onOpenChange(false);
    } catch (error) {
      console.error("Error creating visualization:", error);
      toast({
        title: "Error",
        description: "Failed to create visualization. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsCreating(false);
    }
  };

  // Initialize preview chart
  useEffect(() => {
    if (step === "preview" && previewChartRef.current && previewConfig) {
      // Destroy existing chart if it exists
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const ctx = previewChartRef.current.getContext("2d");
      if (ctx) {
        chartInstance.current = new Chart(ctx, previewConfig);
      }
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [step, previewConfig]);

  // Clean up on dialog close
  const handleDialogChange = (open: boolean) => {
    if (!open) {
      // Clean up state
      reset();
      setSelectedDataset(null);
      setSelectedDatasetId("");
      setChartType("");
      setFields([]);
      setSelectedFields([]);
      setPreviewConfig(null);
      setStep("dataset");
      
      // Destroy chart
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Visualization</DialogTitle>
          <DialogDescription>
            Transform your data into visual insights
          </DialogDescription>
        </DialogHeader>

        <Tabs value={step} onValueChange={(value) => setStep(value as any)} className="mt-2">
          <TabsList className="grid grid-cols-4 mb-6">
            <TabsTrigger value="dataset" disabled={step !== "dataset"}>Dataset</TabsTrigger>
            <TabsTrigger value="type" disabled={!selectedDataset}>Chart Type</TabsTrigger>
            <TabsTrigger value="config" disabled={!chartType}>Configure</TabsTrigger>
            <TabsTrigger value="preview" disabled={!previewConfig}>Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="dataset" className="space-y-6">
            <div className="space-y-4">
              <div className="grid gap-2">
                <Label>Select Dataset</Label>
                <Select value={selectedDatasetId} onValueChange={handleDatasetSelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a dataset" />
                  </SelectTrigger>
                  <SelectContent>
                    {datasets.map((dataset) => (
                      <SelectItem key={dataset.id} value={dataset.id.toString()}>
                        {dataset.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedDataset && (
                <div className="p-4 bg-neutral-50 rounded-md">
                  <h4 className="font-medium mb-1">{selectedDataset.name}</h4>
                  {selectedDataset.description && (
                    <p className="text-sm text-neutral-600 mb-2">{selectedDataset.description}</p>
                  )}
                  <div className="text-sm text-neutral-500">
                    <span>
                      {Array.isArray(selectedDataset.data)
                        ? `${selectedDataset.data.length.toLocaleString()} records`
                        : "Data format not supported"}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <Button
                  onClick={() => setStep("type")}
                  disabled={!selectedDataset}
                >
                  Next Step <ArrowRight className="ml-2" size={16} />
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="type" className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {chartTypes.map((type) => (
                <Button
                  key={type.id}
                  variant={chartType === type.id ? "default" : "outline"}
                  className="h-auto py-4 flex flex-col items-center justify-center"
                  onClick={() => handleChartTypeSelect(type.id)}
                >
                  <type.icon className="mb-2" size={24} />
                  <span>{type.name}</span>
                </Button>
              ))}
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep("dataset")}>
                Back
              </Button>
              <Button
                onClick={() => setStep("config")}
                disabled={!chartType}
              >
                Next Step <ArrowRight className="ml-2" size={16} />
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="config" className="space-y-6">
            <div className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="name" className={errors.name ? "text-destructive" : ""}>
                  Visualization Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="E.g., Monthly User Engagement"
                  {...register("name", { required: "Visualization name is required" })}
                  className={errors.name ? "border-destructive" : ""}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="labelField" className={errors.labelField ? "text-destructive" : ""}>
                  Label Field <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={labelField}
                  onValueChange={(value) => register("labelField").onChange({ target: { value } })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select field for labels (X-axis)" />
                  </SelectTrigger>
                  <SelectContent>
                    {fields.map((field) => (
                      <SelectItem key={field} value={field}>
                        {field}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.labelField && (
                  <p className="text-sm text-destructive">{errors.labelField.message}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label>
                  Data Fields <span className="text-destructive">*</span>
                </Label>
                <div className="bg-neutral-50 p-3 rounded-md max-h-40 overflow-y-auto">
                  <div className="space-y-2">
                    {fields.length > 0 ? (
                      fields
                        .filter(field => field !== labelField)
                        .map((field) => (
                          <div key={field} className="flex items-center">
                            <input
                              type="checkbox"
                              id={`field-${field}`}
                              checked={selectedFields.includes(field)}
                              onChange={() => toggleFieldSelection(field)}
                              className="mr-2"
                            />
                            <label
                              htmlFor={`field-${field}`}
                              className="text-sm cursor-pointer"
                            >
                              {field}
                            </label>
                          </div>
                        ))
                    ) : (
                      <div className="text-sm text-neutral-500 flex items-center">
                        <EyeOff size={16} className="mr-2" />
                        No fields available
                      </div>
                    )}
                  </div>
                </div>
                {selectedFields.length === 0 && (
                  <p className="text-sm text-destructive">Please select at least one data field</p>
                )}
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep("type")}>
                  Back
                </Button>
                <Button
                  onClick={generatePreview}
                  disabled={
                    !chartType ||
                    !visualizationName ||
                    !labelField ||
                    selectedFields.length === 0
                  }
                >
                  Generate Preview <ArrowRight className="ml-2" size={16} />
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="preview" className="space-y-6">
            <div className="bg-white border rounded-md p-4 aspect-[4/3]">
              <canvas ref={previewChartRef} />
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep("config")}>
                Back to Config
              </Button>
              <Button
                onClick={handleCreateVisualization}
                disabled={isCreating}
              >
                {isCreating ? "Creating..." : "Create Visualization"}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
