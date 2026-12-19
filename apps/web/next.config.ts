import type { NextConfig } from "next";

const config: NextConfig = {
  // Otherwise `next dev` writes its own coding-agent instructions into the repo.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
