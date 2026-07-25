import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DailyTools USA",
    short_name: "DailyTools",
    description: "Fast, free tools for everyday American life.",
    start_url: "/",
    display: "standalone",
    background_color: "#F6F8FB",
    theme_color: "#2563EB",
  };
}
