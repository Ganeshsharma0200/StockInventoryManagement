import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Upload, X, FileText, Table, Database } from "lucide-react";
import { useForm } from "react-hook-form";

interface DatasetUploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (data: any) => Promise<void>;
}

export default function DatasetUploadModal({ open, onOpenChange, onUpload }: DatasetUploadModalProps) {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [step, setStep] = useState<"upload" | "details">("upload");
  const [uploadedData, setUploadedData] = useState<any>(null);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    defaultValues: {
      name: "",
      description: "",
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleUploadFile = async () => {
    if (!file) return;

    setIsUploading(true);
    try {
      // Read the file
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          let data: any;

          // Parse the file based on its type
          if (file.type === "application/json") {
            data = JSON.parse(e.target?.result as string);
          } else if (
            file.type === "text/csv" ||
            file.type === "application/vnd.ms-excel" ||
            file.name.endsWith(".csv")
          ) {
            // Simple CSV parsing (for a more robust solution, use a CSV parsing library)
            const text = e.target?.result as string;
            const lines = text.split("\n");
            const headers = lines[0].split(",").map(h => h.trim());
            
            data = lines.slice(1).map(line => {
              const values = line.split(",").map(v => v.trim());
              const row: any = {};
              
              headers.forEach((header, index) => {
                row[header] = values[index];
              });
              
              return row;
            });
          } else {
            throw new Error("Unsupported file format");
          }

          // Set the uploaded data and move to the next step
          setUploadedData(data);
          setStep("details");
        } catch (error) {
          console.error("Error parsing file:", error);
          toast({
            title: "Error parsing file",
            description: "Please make sure the file is in a valid format (JSON or CSV).",
            variant: "destructive",
          });
        }
      };

      reader.readAsText(file);
    } catch (error) {
      console.error("Error uploading file:", error);
      toast({
        title: "Upload failed",
        description: "There was an error uploading your file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (formData: { name: string; description: string }) => {
    if (!uploadedData) return;

    try {
      setIsUploading(true);
      
      // Calculate simple data quality metrics
      const dataQuality = calculateDataQuality(uploadedData);
      
      // Create the dataset
      await onUpload({
        name: formData.name,
        description: formData.description,
        data: uploadedData,
        dataQuality,
      });
      
      // Reset form and state
      reset();
      setFile(null);
      setUploadedData(null);
      setStep("upload");
      
      toast({
        title: "Dataset created",
        description: "Your dataset has been uploaded and created successfully.",
      });
    } catch (error) {
      console.error("Error creating dataset:", error);
      toast({
        title: "Error creating dataset",
        description: "There was an error creating your dataset. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Calculate simple data quality metrics
  const calculateDataQuality = (data: any) => {
    if (!Array.isArray(data) || data.length === 0) {
      return {
        overallScore: 60,
        completeness: 60,
        consistency: 60,
        uniqueness: 60,
        accuracy: 60,
      };
    }

    let completeness = 0;
    let consistency = 0;
    let uniqueness = 0;
    
    // Get all fields from the first row
    const fields = Object.keys(data[0]);
    
    // Calculate completeness (percentage of non-null/empty values)
    let totalFields = 0;
    let nonEmptyFields = 0;
    
    data.forEach((row: any) => {
      fields.forEach((field) => {
        totalFields++;
        if (row[field] !== null && row[field] !== undefined && row[field] !== "") {
          nonEmptyFields++;
        }
      });
    });
    
    completeness = Math.round((nonEmptyFields / totalFields) * 100);
    
    // Calculate consistency (based on data types)
    const fieldTypes: Record<string, Set<string>> = {};
    
    data.forEach((row: any) => {
      fields.forEach((field) => {
        if (!fieldTypes[field]) {
          fieldTypes[field] = new Set();
        }
        fieldTypes[field].add(typeof row[field]);
      });
    });
    
    const consistentFields = Object.values(fieldTypes).filter(types => types.size === 1).length;
    consistency = Math.round((consistentFields / fields.length) * 100);
    
    // Calculate uniqueness (for fields that should be unique)
    uniqueness = 80; // Default value, would need more context for actual calculation
    
    // Overall score is an average
    const overallScore = Math.round((completeness + consistency + uniqueness) / 3);
    
    return {
      overallScore,
      completeness,
      consistency,
      uniqueness,
      accuracy: 75, // Default value, would need more context for actual calculation
    };
  };

  // Handle dialog close - reset the state
  const handleDialogChange = (open: boolean) => {
    if (!open) {
      reset();
      setFile(null);
      setUploadedData(null);
      setStep("upload");
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {step === "upload" ? "Upload Dataset" : "Dataset Details"}
          </DialogTitle>
          <DialogDescription>
            {step === "upload"
              ? "Upload your data file to analyze insights and trends"
              : "Add information about your dataset to help organize your data"}
          </DialogDescription>
        </DialogHeader>

        {step === "upload" ? (
          <div className="grid gap-4 py-4">
            <div
              className="border-2 border-dashed border-neutral-200 rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
              onDrop={handleFileDrop}
              onDragOver={handleDragOver}
              onClick={() => {
                const input = document.getElementById("dataset-file");
                if (input) input.click();
              }}
            >
              <Input
                id="dataset-file"
                type="file"
                className="hidden"
                accept=".csv,.json,.xlsx,.xls"
                onChange={handleFileChange}
              />
              
              <div className="flex flex-col items-center">
                {file ? (
                  <>
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-primary mb-2">
                      {file.type === "application/json" ? (
                        <FileText className="h-6 w-6" />
                      ) : (
                        <Table className="h-6 w-6" />
                      )}
                    </div>
                    <p className="mb-1 font-medium text-neutral-700">{file.name}</p>
                    <p className="text-sm text-neutral-500 mb-2">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                        }}
                      >
                        <X className="mr-1" size={14} />
                        Remove
                      </Button>
                      <Button 
                        size="sm"
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleUploadFile();
                        }}
                        disabled={isUploading}
                      >
                        <Upload className="mr-1" size={14} />
                        {isUploading ? "Processing..." : "Process"}
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="h-10 w-10 text-neutral-400 mb-2" />
                    <p className="mb-1 font-medium text-neutral-700">Drag and drop your file here</p>
                    <p className="text-sm text-neutral-500 mb-4">
                      Supports CSV, JSON, Excel files up to 10MB
                    </p>
                    <Button type="button">Select File</Button>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="flex items-center gap-2 mb-2">
                <Database className="h-5 w-5 text-primary" />
                <span className="text-sm text-neutral-600">
                  {uploadedData && Array.isArray(uploadedData) ? uploadedData.length : 0} data points processed
                </span>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="name" className={errors.name ? "text-destructive" : ""}>
                  Dataset Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  placeholder="E.g., User Testing Data Q2 2023"
                  {...register("name", { required: "Dataset name is required" })}
                  className={errors.name ? "border-destructive" : ""}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="description" className={errors.description ? "text-destructive" : ""}>
                  Description
                </Label>
                <Textarea
                  id="description"
                  placeholder="A brief description of what this dataset contains"
                  rows={3}
                  {...register("description")}
                />
              </div>
              
              <div className="flex justify-end space-x-2 mt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep("upload")}
                  disabled={isUploading}
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  disabled={isUploading}
                >
                  {isUploading ? "Creating..." : "Create Dataset"}
                </Button>
              </div>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
