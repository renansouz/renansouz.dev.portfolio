import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Renan Souza · Sites e sistemas",
    short_name: "Renan Souza",
    description: "Sites, lojas online, sistemas e apps para empresas.",
    start_url: "/",
    display: "standalone",
    background_color: "#F3EEE4",
    theme_color: "#0E2A3A",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
