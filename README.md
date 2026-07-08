# 🌌 NexOps Protocol
### *The Intelligent Infrastructure Layer for Smart Contract Operations*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Stack: Bitcoin Cash](https://img.shields.io/badge/Blockchain-Bitcoin%20Cash-green)](https://bitcoincash.org/)
[![Layer: AI](https://img.shields.io/badge/Layer-AI--Powered-blueviolet)](https://gemini.google.com/)

NexOps Protocol is a high-performance, AI-driven development and operations layer designed to streamline the lifecycle of Bitcoin Cash (BCH) smart contracts. By bridging the gap between natural language intent and low-level CashScript execution, NexOps empowers developers and organizations to build secure, audited, and scalable DeFi protocols with unprecedented speed.

---

## 🚀 Key Features

- **🧠 AI-Assisted Contract Generation**: Transform complex business logic into validated CashScript code using state-of-the-art LLMs.
- **🛡️ Automated Audit & Auto-Fix**: Real-time security scanning with an integrated feedback loop to correct logic and compile errors.
- **⚡ Guided Interaction Flow**: A robust 3-step progressive stepper (Connect -> Fund -> Run) that automates the transition from compilation to live on-chain interaction.
- **🔗 Multi-Wallet Broadcast Engine**: Full integration with WalletConnect v2 and temporary "Burner" wallets for seamless Chipnet testing.
- **📊 Operational Intelligence**: Real-time UTXO monitoring, automated faucet funding, WIH burner wallets for quick Chipnet testing.
- **🧩 Smart Contract Wizards**: Access high-level templates for Treasuries, Governance, and Escrows, generating production-ready code in seconds.
- **🧬 VisualFlow Architecture**: Automated logic mapping that parses CashScript branching (if/else) and validation rules into a high-density relationship "pallet" for clear architectural oversight.
- **🏛️ Verified Global Registry**: Publish and share audited contracts with the community to promote open, secure, and reusable smart contract patterns.
- **☁️ Persistent Cloud Sync**: Reliable project storage with a "local-first" priority and automatic Supabase cloud synchronization.
- **🔑 Bring Your Own Key (BYOK)**: Optional integration for Groq and OpenRouter keys, granting full control over AI provider usage and RAG behavior.

---

## 🏗️ Architecture

NexOps is built on a modular "Nexus" architecture that prioritizes security and developer experience:

- **Nexus Frontend**: A polished React + Vite application utilizing Tailwind CSS for a premium, high-density dashboard experience.
- **Inference Layer**: Pluggable AI backend supporting advanced reasoning for contract generation and audit report synthesis.
- **Blockchain Interface**: Direct integration with `libauth` and `electrum-cash` for robust network interactions and hardware wallet compatibility.
- **🔐 Privacy-First Security**: User API keys for BYOK are stored exclusively in `localStorage` and sent over encrypted channels only for request fulfillment.

### MCP contract generation (Project Workspace)

The IDE connects to **nexops-mcp** over WebSocket (`VITE_BACKEND_URL/ws/generate`, default `http://localhost:3000`).

- **Fast Generate** (default): `action: generate` with `interactive: false`
- **Design with NexOps**: guided `spec_turn` → `spec_review` → `spec_confirm` → `generate`
- **Composition support** is rendered verbatim from API `composition_support` — the frontend does not maintain a local pattern matrix

TypeScript types in `types/mcp.ts` extend `FRONTEND_INTEGRATION.md` §8–9 with backend fields (`guidance`, `suggested_default`, `planning_report`, etc.) until the backend doc is updated.

---

## 🛠️ Tech Stack

The following technologies power the NexOps ecosystem:

<p align="center">
  <strong>React.js</strong> | <strong>TypeScript</strong> | <strong>TailwindCSS</strong> | <strong>Gemini API</strong> | <strong>Groq + Llama 3</strong> | <strong>CashScript</strong> | <strong>WalletConnect</strong> | <strong>Vite</strong>
</p>


---

## 🏁 Getting Started

### Prerequisites

- **Node.js**: v18.x or higher
- **Package Manager**: npm or yarn
- **Wallet**: A BCH-compatible wallet (supporting WalletConnect) for deployment features.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/NexOps-cash/nexops.git

   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Copy [`.env.example`](.env.example) to `.env.local` and fill in values:
   ```env
   GROQ_API_KEY=
   VITE_WALLETCONNECT_PROJECT_ID=
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=

   ```


4. Launch the Development Server:
   ```bash
   npm run dev
   ```

5. Optional — run the same checks as CI:

   ```bash
   npm test
   npm run typecheck
   ```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Vercel, Supabase migrations, and registry edge function deploy.

---

## 🗺️ Roadmap

- [x] **Q1 2025**: Bring Your Own Key (BYOK) Integration for Groq/OpenRouter.
- [ ] **Q3 2025**: Multi-contract composition support (linking multiple scripts).
- [ ] **Q4 2025**: Integrated automated testing suite with BCH-sandbox.
- [ ] **Q1 2026**: "One-Click Protocol" templates for common DeFi primitives (DEX, Lending, Stablecoins).
- [ ] **Q2 2026**: NexOps API for external integration into CI/CD pipelines.

---

## 🤝 Contributing

Contributions are welcome. Fork the repo, create a feature branch, run `npm test` and `npm run typecheck`, then open a pull request.

---

## 📄 License

MIT — see the repository license file when published.

---

<p align="center">
  Built with ❤️ by the NexOps Foundation Team
</p>
