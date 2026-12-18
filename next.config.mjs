const nextConfig = {
  // Permite o "npm run dev" pelo endereço do GitHub Codespaces
  allowedDevOrigins: ["*.app.github.dev"],
  // Impede o Next.js de gerar o AGENTS.md
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // Coloca o CSS (menos de 1 KB) dentro do HTML, sem uma requisição que segura a primeira pintura
    inlineCss: true,
  },
};

export default nextConfig;
