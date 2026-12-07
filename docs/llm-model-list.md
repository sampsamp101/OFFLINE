# LLM models you can use (December 2026)

_Researched 2026-12-07. AI models change monthly. Many names and prices below come from third-party trackers that sometimes disagree. Items marked **(unconfirmed)** appeared in only one source. Always check the provider's own model and pricing page before you write code against a model ID._

"Complete" isn't possible: Hugging Face alone hosts over a million models. This list covers **every major model family you can actually call from an app**, grouped by how you get to it.

Prices are **USD per 1 million tokens, input / output**. A typical Offreply reply uses about 10k input and 500 output tokens.

---

## A. AI labs with their own API (hosted, closed weights)

| Company | Models (newest first) | Approx. price (in / out) | Free tier? | Notes for Offreply |
|---|---|---|---|---|
| **Anthropic** (Claude) | Fable 5.2 (top tier), Opus 5.5, Sonnet 5.5, **Haiku 5.5** | Haiku 5.5 ≈ $0.10 / $0.50 · Sonnet 5.5 ≈ $2 / $10 · Fable 5.2 ≈ $8 / $40 | No | Haiku 5.5 is a strong cheap pick for tool calling |
| **OpenAI** (GPT) | GPT-6.2 Sol (flagship), GPT-6.2 Astra, GPT-6.1 Terra, GPT-6 Luna (small) **(unconfirmed lineup)**; older: GPT-5.5, GPT-5.4 mini, GPT-4o mini | GPT-6 Luna ≈ $0.10 / $0.50 **(unconfirmed)** · GPT-5.4 mini ≈ $0.75 / $4.50 · GPT-4o mini ≈ $0.15 / $0.60 | No | Small models are fine; GPT-4 was removed from the API in Oct 2026 |
| **Google** (Gemini) | Gemini 3.8 Flash, 3.6 Flash, 3.5 Flash-Lite, 3.1 Pro (preview); "Gemini 4 Argon" **(unconfirmed)** | 3.8 Flash ≈ $0.75 / $3.75 (promo until Dec 31 2026, then ≈ $1.50 / $7.50) | **Yes**, for Flash / Flash-Lite (small daily limits) | Good free prototype; Flash-Lite is the cheapest option |
| **xAI** (Grok) | Grok 4.7, 4.6, 4.5 | ≈ $2 / $6 (doubles above 200k-token prompts) | No | Priced like a mid/top tier; overkill here |
| **Meta** (Muse) | Muse Spark 1.3, Muse Ember (small, cheap), Muse Wonder (preview), via the Meta Model API **(names vary by source)** | Not confirmed | Unclear | New API, launched July 2026 |
| **Mistral** (EU) | Mistral Large 4, Medium 3.5, **Small 4** | Small 4 ≈ $0.15 / $0.60 · Large 4 ≈ $0.70 / $2.10 **(unconfirmed)** | Limited | EU company, which can matter for privacy rules |
| **Cohere** | Command A, Command A+ | $0.04–2.50 / $0.15–10 depending on model | Trial key | Focused on business and search (RAG) |
| **Amazon** (Nova) | Amazon Nova family | See Bedrock pricing | No | Only through AWS Bedrock |

## B. Open-weight models (download, or call through a host)

"Open weight" means the model file is public. You can run it on your own hardware (section D) or pay a host to run it (section C). Check each **license** before commercial use.

| Family (company) | Latest models | License | Notes |
|---|---|---|---|
| **gpt-oss** (OpenAI) | gpt-oss-120b, gpt-oss-20b | Open | Native tool calling. Groq ≈ $0.15 / $0.60 for 120b |
| **Gemma** (Google) | Gemma 4: E2B, E4B, 12B, 26B-A4B, 31B | Apache 2.0 | Small sizes run on a laptop |
| **Llama** (Meta) | Llama 4 Scout, Llama 4 Maverick (no Llama 5 confirmed) | Llama 4 Community License (EU restrictions on multimodal use) | Widely hosted |
| **Muse open** (Meta) | Muse Glimmer (30B), Muse Spark Open | Muse Model License | New in Aug–Oct 2026 |
| **Qwen** (Alibaba) | Qwen3.8-Max (huge), **Qwen3.8-27B** | 27B: Apache 2.0 · Max: custom | Qwen models are often top-rated for tool calling at small sizes |
| **DeepSeek** | DeepSeek V4 Pro, **V4.1 Flash** | MIT | Very cheap through hosts |
| **Kimi** (Moonshot AI) | Kimi K3, K3.1 Pro | Custom | Very large (trillions of parameters) |
| **GLM** (Z.ai) | GLM-5.3, **GLM-5.3-Flash** | Flash: MIT · full: custom | |
| **MiniMax** | MiniMax M3 | MiniMax community license | |
| **Mistral** | Mistral Small 4 | Apache 2.0 | Also on Mistral's own API |
| **MiMo** (Xiaomi) | MiMo-V2-Pro | Check the model card | |
| **Command A+** (Cohere) | Command A+ | Open weight **(unconfirmed)** | |

**Privacy note:** calling DeepSeek, Qwen, Kimi or GLM through their **own** APIs sends messages to servers in China. If that matters for your users, use the same open models through a US or EU host from section C.

## C. Hosting providers (one API key, many open models)

| Provider | What it's known for | Free tier? |
|---|---|---|
| **OpenRouter** | One key for 400+ models from 80+ providers, including Claude, GPT and Gemini. Adds about 5.5% on credits | **Yes**, a rotating set of free models, plus an `openrouter/free` router that can filter for tool calling |
| **Groq** | Very fast; gpt-oss, Qwen and other open models | **Yes**, with rate limits (for example about 1,000 requests/day for gpt-oss-120b) |
| **Cerebras** | Fastest tokens per second; gpt-oss-120b, Qwen3.8-27B | Limited |
| **Together AI** | Large open-model catalog plus fine-tuning | Trial credits |
| **Fireworks AI** | Open models plus fine-tuning, fast | Trial credits |
| **DeepInfra** | Often the cheapest per token (for example DeepSeek about $0.14 / $0.28) | Trial credits |

**Big cloud platforms** (usually more setup and an enterprise account):

| Platform | Models |
|---|---|
| **AWS Bedrock** | Claude, Llama, Mistral, Cohere, DeepSeek, Amazon Nova (100+ models) |
| **Google Vertex AI** | Gemini, Claude, Llama, Mistral (200+ models) |
| **Azure AI Foundry** | OpenAI GPT, Llama, Mistral, Phi, plus a very large catalog |

## D. Run it yourself (local)

| Tool | Good small models for tool calling | Hardware |
|---|---|---|
| **Ollama** (also LM Studio, llama.cpp) | Qwen3 / Qwen3.5 8–9B, Gemma 4 (E4B / 12B), Llama 3.3 / Llama 4 Scout | About 0.6 GB of memory per billion parameters at Q4. An 8B model needs about 8 GB of VRAM. Under about 3B parameters, tool calling mostly fails |

Free per token, but it only works while your machine is on. Good for learning, not for replying while you're offline.

---

## Shortlist for Offreply

| Stage | Candidates |
|---|---|
| **Free prototype** | Gemini Flash / Flash-Lite free tier · Groq gpt-oss-120b free tier · OpenRouter free models |
| **Cheap production** (test 2–3 of these with your sample messages) | Claude Haiku 5.5 · Gemini 3.5 Flash-Lite · GPT-6 Luna or GPT-4o mini · Mistral Small 4 · DeepSeek V4.1 Flash or gpt-oss-120b on a US host |
| **Not needed** | Fable 5.2, Opus 5.5, GPT-6.2 Sol, Grok 4.7: top-tier and priced for hard reasoning, not short replies |

Most hosts in section C, plus Groq, OpenRouter and Ollama, accept the **OpenAI-compatible** API format. Write your `llm.ts` adapter against that format first, and you can point it at most of this list by changing only the base URL, key and model name. Anthropic and Gemini also have their own SDKs.

## Sources

- Release trackers: [LLM Gateway timeline](https://llmgateway.io/timeline), [PromptZone](https://www.promptzone.com/ai-model-releases), [LLM Releases](https://www.llm-releases.com/)
- Anthropic pricing: [nOps](https://www.nops.io/blog/claude-api-pricing/), [Bearly](https://bearly.ai/guides/claude-api-pricing)
- OpenAI: [OpenAI models docs](https://developers.openai.com/api/docs/models), [Zapier](https://zapier.com/blog/openai-models/), [Wikipedia: GPT-5.5](https://en.wikipedia.org/wiki/GPT-5.5), [nOps](https://www.nops.io/blog/openai-api-pricing/)
- Google: [Wikipedia: Gemini](https://en.wikipedia.org/wiki/Google_Gemini), [Firebase AI Logic models](https://firebase.google.com/docs/ai-logic/models), [Google Cloud models](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/google-models), [Gemini free tier (DEV)](https://dev.to/hassann/gemini-api-free-tier-in-2026-limits-models-and-when-you-get-billed-4081)
- xAI / Mistral / Cohere: [ai-toolbox Grok models](https://www.ai-toolbox.co/grok-models/grok-models-explained-2026), [CloudQuell](https://www.cloudquell.com/blog/new-ai-models/), [DemandSphere tracker](https://www.demandsphere.com/research/demandsphere-radar/ai-frontier-model-tracker/)
- Meta: [Wikipedia: Llama](https://en.wikipedia.org/wiki/Llama_(language_model)), [innFactory](https://innfactory.ai/en/ai-models/meta-llama/), [Teamvoy](https://teamvoy.com/blog/llama-5-released/)
- Open weights: [Wavect](https://wavect.io/blog/open-weight-llm-comparison-2026/), [Morph](https://www.morphllm.com/best-open-source-llm), [Wikipedia: Qwen](https://en.wikipedia.org/wiki/Qwen), [Wikipedia: Xiaomi MiMo](https://en.wikipedia.org/wiki/Xiaomi_MiMo)
- Hosts: [CloudZero](https://www.cloudzero.com/blog/llm-inference-providers/), [LLM Podium](https://llmpodium.com/blog/cheapest-and-fastest-llm-api-providers-2026), [OpenRouter Cerebras](https://openrouter.ai/provider/cerebras), [OpenRouter free router](https://openrouter.ai/openrouter/free:free), [Groq free tier](https://pricepertoken.com/endpoints/groq/free)
- Cloud platforms: [Tech Insider](https://tech-insider.org/bedrock-vs-azure-ai-foundry-vs-vertex-ai-2026/), [Wikipedia: Vertex AI](https://en.wikipedia.org/wiki/Vertex_AI)
- Local: [Docker blog](https://www.docker.com/blog/local-llm-tool-calling-a-practical-evaluation/), [LocalAI Master](https://localaimaster.com/blog/best-ollama-models-tool-calling)
