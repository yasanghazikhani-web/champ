const CHAM_CONFIG = Object.freeze({

  appName: "Cham",

  appVersion: "0.1.0",

  language: "fa",

  theme: "dark",

  supabaseUrl:
    "https://cpyslkmkopfsfpuwjplh.supabase.co",

  supabaseKey:
    "sb_publishable_IFbz2u9luVzaYldkiHlifQ_16K_9iI1",

  website:
    "https://yasanghazikhani-web.github.io/champ/",

  messageLimit: 4000,

  usernameMinLength: 4,

  usernameMaxLength: 24

});

const chamDB = window.supabase.createClient(
  CHAM_CONFIG.supabaseUrl,
  CHAM_CONFIG.supabaseKey,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  }
);
