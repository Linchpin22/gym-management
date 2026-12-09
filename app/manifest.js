export default function manifest() {
  return {
    name: "Gym Hisaab",
    short_name: "Gym Hisaab",
    description: "Manage your gym, members and payments",

    id: "/",
    start_url: "/",
    scope: "/",

    display: "standalone",

    background_color: "#ffffff",
    theme_color: "#16a34a",

    icons: [
      {
        src: "/192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}