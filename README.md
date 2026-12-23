# React + Vite

## Socle Groq (sans interface d’assistant pour le moment)

Les échanges IA passent par des fonctions Supabase afin que `GROQ_API_KEY` reste côté serveur. Le client React utilise `src/lib/aiClient.js`. La rubrique « Plat du jour » appelle `seasonal-dishes` pour générer trois suggestions adaptées à la saison en France.

Pour préparer l’environnement local, copiez `.env.example` vers `.env`, puis renseignez `GROQ_API_KEY`. La clé n’utilise volontairement pas le préfixe `VITE_`, qui exposerait sa valeur au navigateur. Gardez `.env` local et non versionné.

Les fonctions utilisent `openai/gpt-oss-120b` par défaut. Vous pouvez remplacer le modèle avec `GROQ_MODEL`. En local, servez les fonctions avec `supabase functions serve --env-file .env`. Pour l’hébergement, configurez `GROQ_API_KEY` et `GROQ_MODEL` dans les secrets Supabase, puis déployez `seasonal-dishes`, `recipe-details`, `generate-recipes` et `contact-email` (et `ai-chat` si vous activez l’assistant) avec `supabase functions deploy <nom>`.

## Formulaire de contact

Le formulaire `/contact` envoie ses messages à la fonction Supabase Edge `contact-email`, qui utilise l’API Resend. Configurez les secrets côté serveur (ne pas les préfixer avec `VITE_`) :

```sh
supabase secrets set RESEND_API_KEY=<cle-resend> CONTACT_TO_EMAIL=<adresse-de-reception> CONTACT_FROM_EMAIL=<expediteur-verifie-chez-resend>
supabase functions deploy contact-email
```

`CONTACT_TO_EMAIL` reste un secret Supabase et n’est pas inclus dans le code servi au navigateur. L’adresse d’expédition doit appartenir à un domaine vérifié dans Resend. La fonction est publique pour permettre aux visiteurs non connectés d’écrire ; configurez une protection anti-abus adaptée avant une mise en production à fort trafic.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
