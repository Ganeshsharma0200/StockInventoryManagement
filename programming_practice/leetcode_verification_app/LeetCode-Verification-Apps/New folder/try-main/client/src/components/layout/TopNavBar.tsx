import { useState } from "react";
import { 
  Bell, 
  HelpCircle,
  Upload,
  Search,
  Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function TopNavBar() {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleUploadClick = () => {
    setUploadDialogOpen(true);
  };

  const handleNotificationClick = () => {
    toast({
      title: "No new notifications",
      description: "You're all caught up!",
    });
  };

  return (
    <header className="bg-white border-b border-neutral-200 p-4 flex items-center">
      <div className="relative w-full max-w-md">
        <Input
          type="text"
          placeholder="Search your data..."
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-neutral-300"
        />
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" size={18} />
      </div>
      
      <div className="ml-auto flex items-center space-x-4">
        <Button
          variant="ghost"
          size="icon"
          className="text-neutral-500 hover:text-neutral-800"
          onClick={handleNotificationClick}
        >
          <Bell size={20} />
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          className="text-neutral-500 hover:text-neutral-800"
        >
          <HelpCircle size={20} />
        </Button>
        
        <Button
          className="text-white bg-primary hover:bg-blue-600 px-4 py-2 rounded-lg text-sm font-medium"
          onClick={handleUploadClick}
        >
          <Upload className="mr-1" size={18} />
          Upload Data
        </Button>
      </div>

      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Data</DialogTitle>
            <DialogDescription>
              Upload your data file to analyze insights and trends
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="border-2 border-dashed border-neutral-200 rounded-lg p-8 text-center">
              <div className="flex flex-col items-center">
                <Upload className="h-10 w-10 text-neutral-400 mb-2" />
                <p className="mb-1 font-medium text-neutral-700">Drag and drop your file here</p>
                <p className="text-sm text-neutral-500 mb-4">Supports CSV, JSON, Excel files up to 10MB</p>
                <Button>
                  Select File
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
