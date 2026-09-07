<div align="center">

# 🌾 SahakarMitra 2.0 (சககாரமித்ரா)
### **AI-Powered AgriTech & Cooperative Societies Legal Assistant for Tamil Nadu**

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python 3.14](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini%20AI-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector%20Store-orange?style=for-the-badge)](https://www.trychroma.com/)
[![Sentence Transformers](https://img.shields.io/badge/Sentence--Transformers-all--MiniLM--L6--v2-blueviolet?style=for-the-badge)](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

<p align="center">
  <a href="#-key-features"><b>Explore Features</b></a> •
  <a href="#-system-architecture"><b>Architecture</b></a> •
  <a href="#-live-demo--endpoints"><b>Live API</b></a> •
  <a href="#-quick-start"><b>Quick Start</b></a> •
  <a href="#-tamil-speech-engine"><b>Tamil Speech AI</b></a>
</p>

---

</div>

## 📌 Overview

**SahakarMitra 2.0** is a citizen-first, bilingual (Tamil & English) platform bridging the gap between farmers, cooperative society members, and the **Tamil Nadu Cooperative Societies Act, 1983**. 

Equipped with **Retrieval-Augmented Generation (RAG)**, **Multi-Engine Tamil Voice AI**, **Real-Time Mandi Prices**, and **Agro-Weather Advisories**, SahakarMitra transforms dense legal frameworks and agriculture data into voice-guided, easily understandable guidance.

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client["📱 Frontend (Bilingual UI)"]
        UI["Modern Web Interface\n(Tamil / English)"]
        VoiceInput["🎙️ Tamil Voice Recorder\n(Audio Stream / Webm)"]
        TTS["🔊 Voice Playback / TTS"]
    end

    subgraph Backend["⚡ FastAPI Server (:8000)"]
        Router["API Gateway & Controllers"]
        
        subgraph VoiceEngine["🎙️ Multi-Engine Speech Pipeline"]
            Whisper["OpenAI Whisper"]
            GoogleSR["Google Speech Recognition"]
            Pydub["FFmpeg / Pydub Audio Processor"]
            TamilParser["Spoken Tamil Number\n& Section Parser (1-182)"]
        end

        subgraph RAGCore["🧠 RAG & Intelligence Core"]
            Embed["MiniLM-L6-v2 Embeddings"]
            Chroma["ChromaDB Vector Store\n(182 TNSC Sections Indexed)"]
            Gemini["Google Gemini LLM Engine"]
            Translator["Deep Translator (Ta ⇄ En)"]
        end
    end

    UI --> VoiceInput
    VoiceInput --> Router
    Router --> VoiceEngine
    VoiceEngine --> TamilParser
    TamilParser --> RAGCore
    RAGCore --> Chroma
    Chroma --> Gemini
    Gemini --> Translator
    Translator --> Router
    Router --> TTS
    Router --> UI
