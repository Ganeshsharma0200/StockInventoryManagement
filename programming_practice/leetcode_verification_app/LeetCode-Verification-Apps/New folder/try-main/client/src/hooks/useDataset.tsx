import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dataset } from "@shared/schema";

export function useDatasets() {
  const { toast } = useToast();
  
  // Fetch all datasets for current user
  const { 
    data: datasets,
    isLoading,
    error,
    refetch
  } = useQuery<Dataset[]>({
    queryKey: ["/api/datasets"],
  });

  // Create new dataset
  const createDatasetMutation = useMutation({
    mutationFn: async (newDataset: Omit<Dataset, "id" | "userId" | "created" | "lastModified">) => {
      const response = await apiRequest("POST", "/api/datasets", newDataset);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/datasets"] });
      toast({
        title: "Dataset created",
        description: "Your dataset has been created successfully.",
      });
    },
    onError: (error) => {
      console.error("Error creating dataset:", error);
      toast({
        title: "Error",
        description: "Failed to create dataset. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update existing dataset
  const updateDatasetMutation = useMutation({
    mutationFn: async ({ id, ...update }: { id: number } & Partial<Dataset>) => {
      const response = await apiRequest("PUT", `/api/datasets/${id}`, update);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/datasets"] });
      toast({
        title: "Dataset updated",
        description: "Your dataset has been updated successfully.",
      });
    },
    onError: (error) => {
      console.error("Error updating dataset:", error);
      toast({
        title: "Error",
        description: "Failed to update dataset. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete dataset
  const deleteDatasetMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/datasets/${id}`, undefined);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/datasets"] });
      toast({
        title: "Dataset deleted",
        description: "Your dataset has been deleted successfully.",
      });
    },
    onError: (error) => {
      console.error("Error deleting dataset:", error);
      toast({
        title: "Error",
        description: "Failed to delete dataset. Please try again.",
        variant: "destructive",
      });
    },
  });

  return {
    datasets,
    isLoading,
    error,
    refetch,
    createDataset: createDatasetMutation.mutateAsync,
    updateDataset: updateDatasetMutation.mutateAsync,
    deleteDataset: deleteDatasetMutation.mutateAsync,
    isCreating: createDatasetMutation.isPending,
    isUpdating: updateDatasetMutation.isPending,
    isDeleting: deleteDatasetMutation.isPending,
  };
}

export function useDataset(id: number | null) {
  const { toast } = useToast();
  
  // Fetch a specific dataset
  const { 
    data: dataset,
    isLoading,
    error,
    refetch
  } = useQuery<Dataset>({
    queryKey: [`/api/datasets/${id}`],
    enabled: !!id, // Only run the query if we have an ID
  });

  // Get insights for this dataset
  const { 
    data: insights,
    isLoading: insightsLoading,
  } = useQuery({
    queryKey: [`/api/insights/dataset/${id}`],
    enabled: !!id, // Only run the query if we have an ID
  });

  // Get visualizations for this dataset
  const { 
    data: visualizations,
    isLoading: visualizationsLoading,
  } = useQuery({
    queryKey: [`/api/visualizations/dataset/${id}`],
    enabled: !!id, // Only run the query if we have an ID
  });

  // Get messages for this dataset
  const { 
    data: messages,
    isLoading: messagesLoading,
  } = useQuery({
    queryKey: [`/api/messages/dataset/${id}`],
    enabled: !!id, // Only run the query if we have an ID
  });

  return {
    dataset,
    insights,
    visualizations,
    messages,
    isLoading: isLoading || insightsLoading || visualizationsLoading || messagesLoading,
    error,
    refetch,
  };
}
