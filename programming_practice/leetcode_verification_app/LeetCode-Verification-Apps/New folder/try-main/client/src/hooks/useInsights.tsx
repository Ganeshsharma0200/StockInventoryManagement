import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Insight } from "@shared/schema";

export function useInsights() {
  const { toast } = useToast();
  
  // Fetch all insights (this would typically be filtered by user on the server)
  const { 
    data: insights,
    isLoading,
    error,
    refetch
  } = useQuery<Insight[]>({
    queryKey: ["/api/insights"],
  });

  // Generate insights for a dataset
  const generateInsightsMutation = useMutation({
    mutationFn: async (datasetId: number) => {
      // In a real implementation, this would call an AI service to analyze the dataset
      // For now, we'll simulate by creating some sample insights
      const insightTypes = ["Trend", "Correlation", "Anomaly", "Pattern"];
      const descriptions = [
        "User engagement peaks on Tuesdays and Wednesdays, dropping 32% on weekends",
        "Strong correlation (0.78) between color scheme satisfaction and overall brand perception",
        "Unusual drop in mobile engagement during 4-5pm on weekdays compared to other platforms",
        "Users who interact with the tutorial are 65% more likely to complete their first transaction",
        "Session duration decreases by 18% when users encounter more than 2 form validation errors"
      ];
      
      // Create multiple insights
      const insightPromises = Array(3).fill(0).map(async (_, i) => {
        const type = insightTypes[Math.floor(Math.random() * insightTypes.length)];
        const description = descriptions[Math.floor(Math.random() * descriptions.length)];
        const confidence = Math.floor(Math.random() * 30) + 65; // Random between 65-95
        
        const response = await apiRequest("POST", "/api/insights", {
          type,
          description,
          confidence,
          datasetId,
          source: `Dataset Analysis ${i + 1}`,
          starred: false
        });
        
        return response.json();
      });
      
      return Promise.all(insightPromises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
      toast({
        title: "Insights generated",
        description: "New insights have been generated from your data.",
      });
    },
    onError: (error) => {
      console.error("Error generating insights:", error);
      toast({
        title: "Error",
        description: "Failed to generate insights. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Get insights for a specific dataset
  const useDatasetInsights = (datasetId: number | null) => {
    return useQuery<Insight[]>({
      queryKey: [`/api/insights/dataset/${datasetId}`],
      enabled: !!datasetId,
    });
  };

  // Update an insight (e.g., star/unstar)
  const updateInsightMutation = useMutation({
    mutationFn: async ({ id, ...update }: { id: number } & Partial<Insight>) => {
      const response = await apiRequest("PUT", `/api/insights/${id}`, update);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
    },
    onError: (error) => {
      console.error("Error updating insight:", error);
      toast({
        title: "Error",
        description: "Failed to update insight. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete an insight
  const deleteInsightMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/insights/${id}`, undefined);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/insights"] });
      toast({
        title: "Insight deleted",
        description: "The insight has been deleted successfully.",
      });
    },
    onError: (error) => {
      console.error("Error deleting insight:", error);
      toast({
        title: "Error",
        description: "Failed to delete insight. Please try again.",
        variant: "destructive",
      });
    },
  });

  return {
    insights,
    isLoading,
    error,
    refetch,
    generateInsights: generateInsightsMutation.mutateAsync,
    isGenerating: generateInsightsMutation.isPending,
    updateInsight: updateInsightMutation.mutateAsync,
    isUpdating: updateInsightMutation.isPending,
    deleteInsight: deleteInsightMutation.mutateAsync,
    isDeleting: deleteInsightMutation.isPending,
    useDatasetInsights,
  };
}
