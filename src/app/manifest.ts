import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Gladys HUMAN AI",
    short_name: "Gladys",
    description: "Votre intelligence artificielle pour réfléchir, créer et avancer.",
    lang: "fr",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#faf7ff",
    theme_color: "#9D7BEA",
    icons: [
      {
        src: "/brand/gladys-human-ai.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any"
      },
      {
        src: "/brand/gladys-human-ai.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable"
      }
    ]
  };
}
