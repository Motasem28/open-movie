/*
 * Open Movies — public site configuration.
 * This file is served to every visitor. Never put secrets in it.
 */
window.OPEN_MOVIES_CONFIG = {
  /* Public URL of the Supabase Edge Function that handles the waitlist.
     Example: "https://<project-ref>.supabase.co/functions/v1/waitlist".
     Leave empty until the backend is deployed. */
  waitlistUrl: "",

  /* Official links. */
  instagramUrl: "https://www.instagram.com/openmovies0/",
  githubUrl: "https://github.com/Motasem28/open-movie",

  /* Patreon creator page. Added only after the page is published by the
     parent or legal guardian. While empty, support buttons open support.html. */
  patreonUrl: "",

  supportPageUrl: "./support.html"
};
