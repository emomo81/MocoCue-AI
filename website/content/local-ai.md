# Run it with local models

Use a model on your own computer, so your questions and audio don't go to an AI company.

## A local model for answers

1. Install [Ollama](https://ollama.com/download).
2. In PowerShell or Terminal, download a model:

```
ollama pull qwen2.5:3b
```

3. In MocoCue AI, open **Settings › AI Providers › Local & Gateways**. It finds Ollama by itself. Choose the model.

## A local model for speech

In **Settings › Audio › Speech Provider**, choose **Local Models** and download one. Parakeet v2 is English only; v3 covers several languages.

## Local search

In **Settings › Retrieval**, choose models marked **On this device** for embeddings and reranking.

## What still uses the internet

Local models keep your audio and questions on your computer. The app still sends usage statistics and diagnostics unless you turn them off, and features such as web search, calendar and connectors need the internet. See the [Privacy policy](./privacy.md).

Local models are slower on older computers, and small ones make more mistakes.
