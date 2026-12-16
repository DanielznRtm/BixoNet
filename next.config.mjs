export default {
  // Permite o "npm run dev" pelo endereço do GitHub Codespaces
  allowedDevOrigins: ["*.app.github.dev"],
  // Impede o Next.js de gerar o AGENTS.md
  agentRules: false,
  experimental: { agentUpgrade: false },
};
