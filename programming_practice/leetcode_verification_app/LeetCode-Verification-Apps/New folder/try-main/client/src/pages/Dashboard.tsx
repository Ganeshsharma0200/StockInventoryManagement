import { useState } from "react";
import QuickStats from "@/components/dashboard/QuickStats";
import MainChart from "@/components/dashboard/MainChart";
import DataTable from "@/components/dashboard/DataTable";
import DataMetrics from "@/components/dashboard/DataMetrics";
import ChatWithData from "@/components/chat/ChatWithData";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

export default function Dashboard() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [chatFullScreen, setChatFullScreen] = useState(false);
  
  // Handlers for DataTable component
  const handleGenerateMore = () => {
    toast({
      title: "Generating insights",
      description: "Our AI is analyzing your data to generate more insights.",
    });
  };
  
  const handleViewInsight = (id: number) => {
    toast({
      title: "Viewing insight details",
      description: `Opening insight #${id} details.`,
    });
  };
  
  const handleStarInsight = (id: number, starred: boolean) => {
    toast({
      title: starred ? "Insight starred" : "Insight unstarred",
      description: `Insight #${id} has been ${starred ? "added to" : "removed from"} your favorites.`,
    });
  };
  
  const handleImproveDataQuality = () => {
    toast({
      title: "Data Quality Improvement",
      description: "Opening data quality improvement wizard.",
    });
  };
  
  // Toggle chat fullscreen
  const toggleChatFullScreen = () => {
    setChatFullScreen(prev => !prev);
  };

  return (
    <main className="flex-1 overflow-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-800">Designer's Analytics Dashboard</h1>
        <p className="text-neutral-500">Get insights from your data and discover patterns with AI assistance</p>
      </div>

      <QuickStats isLoading={false} stats={[]} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Main chart and data table */}
        <div className={`${chatFullScreen ? 'hidden' : 'lg:col-span-2'} space-y-6`}>
          <MainChart />
          
          <DataTable 
            onGenerateMore={handleGenerateMore}
            onViewInsight={handleViewInsight}
            onStarInsight={handleStarInsight}
          />
        </div>

        {/* Right column - Data metrics and chat */}
        <div className={`${chatFullScreen ? 'col-span-3' : ''} space-y-6`}>
          {!chatFullScreen && <DataMetrics onImprove={handleImproveDataQuality} />}
          
          <ChatWithData 
            fullScreen={chatFullScreen}
            onFullScreenToggle={toggleChatFullScreen}
            suggestedQuestions={[
              "What are the main pain points users reported?",
              "Show user engagement trends by day of week",
              "Compare desktop vs. mobile metrics"
            ]}
          />
        </div>
      </div>
    </main>
  );
}
