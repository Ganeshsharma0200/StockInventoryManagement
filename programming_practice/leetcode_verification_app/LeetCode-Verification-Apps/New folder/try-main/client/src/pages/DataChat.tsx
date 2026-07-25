import { useState, useEffect } from "react";
import { useDatasets } from "@/hooks/useDataset";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ChatWithData from "@/components/chat/ChatWithData";
import { Database, BookOpen, Rocket, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function DataChat() {
  const { datasets, isLoading } = useDatasets();
  const [selectedDataset, setSelectedDataset] = useState<number | null>(null);
  const { toast } = useToast();

  // Suggested questions based on selected dataset
  const generalQuestions = [
    "What are the main trends in this dataset?",
    "Show user engagement patterns by day of week",
    "What are the most significant correlations?",
    "Identify potential outliers in this data"
  ];

  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>(generalQuestions);

  // Update suggested questions when dataset changes
  useEffect(() => {
    if (selectedDataset && datasets) {
      const currentDataset = datasets.find(d => d.id === selectedDataset);
      if (currentDataset) {
        const datasetSpecificQuestions = [
          `What insights can you find in ${currentDataset.name}?`,
          `Show the key metrics from ${currentDataset.name}`,
          `What anomalies exist in ${currentDataset.name}?`,
          `Compare user segments in ${currentDataset.name}`
        ];
        setSuggestedQuestions(datasetSpecificQuestions);
      } else {
        setSuggestedQuestions(generalQuestions);
      }
    } else {
      setSuggestedQuestions(generalQuestions);
    }
  }, [selectedDataset, datasets]);

  const handleTipClick = (tip: string) => {
    toast({
      title: "Tip",
      description: tip,
    });
  };

  return (
    <main className="flex-1 overflow-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-800">DataChat</h1>
        <p className="text-neutral-500">Have a conversation with your data using AI</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar with dataset selector and tips */}
        <div className="space-y-6">
          <Card className="rounded-xl shadow-sm">
            <CardContent className="p-6">
              <h3 className="text-lg font-medium mb-4">Select Dataset</h3>
              <Select 
                value={selectedDataset ? selectedDataset.toString() : ""} 
                onValueChange={(value) => setSelectedDataset(parseInt(value))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a dataset to analyze" />
                </SelectTrigger>
                <SelectContent>
                  {datasets?.map((dataset) => (
                    <SelectItem key={dataset.id} value={dataset.id.toString()}>
                      {dataset.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {!selectedDataset && datasets && datasets.length > 0 && (
                <p className="text-sm text-neutral-500 mt-2">
                  Select a dataset to start a focused conversation
                </p>
              )}
              
              {datasets && datasets.length === 0 && !isLoading && (
                <div className="mt-4">
                  <p className="text-sm text-neutral-500 mb-2">
                    You don't have any datasets yet
                  </p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    asChild
                  >
                    <a href="/datasets">
                      <Database className="mr-2" size={16} />
                      Upload Data
                    </a>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card className="rounded-xl shadow-sm">
            <CardContent className="p-6">
              <h3 className="text-lg font-medium mb-4">Chat Tips</h3>
              <ul className="space-y-3">
                <li>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start p-2 h-auto"
                    onClick={() => handleTipClick("Ask specific questions about patterns, trends, or anomalies to get the most insightful answers.")}
                  >
                    <Lightbulb className="mr-2 h-4 w-4 text-yellow-500" />
                    <span className="text-sm text-left">Ask specific questions about patterns</span>
                  </Button>
                </li>
                <li>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start p-2 h-auto"
                    onClick={() => handleTipClick("Request visualizations to better understand complex relationships in your data.")}
                  >
                    <BookOpen className="mr-2 h-4 w-4 text-purple-500" />
                    <span className="text-sm text-left">Request visualizations for better understanding</span>
                  </Button>
                </li>
                <li>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start p-2 h-auto"
                    onClick={() => handleTipClick("Ask follow-up questions to dive deeper into initial insights.")}
                  >
                    <Rocket className="mr-2 h-4 w-4 text-blue-500" />
                    <span className="text-sm text-left">Ask follow-up questions to explore further</span>
                  </Button>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
        
        {/* Main chat area */}
        <div className="lg:col-span-3">
          <ChatWithData 
            datasetId={selectedDataset}
            suggestedQuestions={suggestedQuestions}
          />
        </div>
      </div>
    </main>
  );
}
