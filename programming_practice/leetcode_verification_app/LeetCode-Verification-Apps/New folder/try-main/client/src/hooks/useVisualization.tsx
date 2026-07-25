import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Visualization } from "@shared/schema";

export function useVisualization() {
  const { toast } = useToast();
  
  // Fetch all visualizations for current user
  const { 
    data: visualizations,
    isLoading,
    error,
    refetch
  } = useQuery<Visualization[]>({
    queryKey: ["/api/visualizations"],
  });

  // Create new visualization
  const createVisualizationMutation = useMutation({
    mutationFn: async (newVisualization: Omit<Visualization, "id" | "userId" | "created">) => {
      const response = await apiRequest("POST", "/api/visualizations", newVisualization);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visualizations"] });
      toast({
        title: "Visualization created",
        description: "Your visualization has been created successfully.",
      });
    },
    onError: (error) => {
      console.error("Error creating visualization:", error);
      toast({
        title: "Error",
        description: "Failed to create visualization. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update existing visualization
  const updateVisualizationMutation = useMutation({
    mutationFn: async ({ id, ...update }: { id: number } & Partial<Visualization>) => {
      const response = await apiRequest("PUT", `/api/visualizations/${id}`, update);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visualizations"] });
      toast({
        title: "Visualization updated",
        description: "Your visualization has been updated successfully.",
      });
    },
    onError: (error) => {
      console.error("Error updating visualization:", error);
      toast({
        title: "Error",
        description: "Failed to update visualization. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete visualization
  const deleteVisualizationMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/visualizations/${id}`, undefined);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visualizations"] });
      toast({
        title: "Visualization deleted",
        description: "Your visualization has been deleted successfully.",
      });
    },
    onError: (error) => {
      console.error("Error deleting visualization:", error);
      toast({
        title: "Error",
        description: "Failed to delete visualization. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Get visualizations for a specific dataset
  const useDatasetVisualizations = (datasetId: number | null) => {
    return useQuery<Visualization[]>({
      queryKey: [`/api/visualizations/dataset/${datasetId}`],
      enabled: !!datasetId,
    });
  };

  return {
    visualizations,
    isLoading,
    error,
    refetch,
    createVisualization: createVisualizationMutation.mutateAsync,
    updateVisualization: updateVisualizationMutation.mutateAsync,
    deleteVisualization: deleteVisualizationMutation.mutateAsync,
    isCreating: createVisualizationMutation.isPending,
    isUpdating: updateVisualizationMutation.isPending,
    isDeleting: deleteVisualizationMutation.isPending,
    useDatasetVisualizations,
  };
}
