import os
import sys
import json
import logging
import re
import shutil
import subprocess
from typing import Optional, List, Any

# Ensure ffmpeg is available in PATH for Whisper & Pydub audio processing
try:
    import imageio_ffmpeg
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    ffmpeg_dir = os.path.dirname(ffmpeg_exe)
    ffmpeg_bin = os.path.join(ffmpeg_dir, "ffmpeg.exe")
    if not os.path.exists(ffmpeg_bin) and os.path.exists(ffmpeg_exe):
        shutil.copy(ffmpeg_exe, ffmpeg_bin)
    if ffmpeg_dir not in os.environ.get("PATH", ""):
        os.environ["PATH"] = ffmpeg_dir + os.pathsep + os.environ.get("PATH", "")
        
    from pydub import AudioSegment
    AudioSegment.converter = ffmpeg_bin
    AudioSegment.ffmpeg = ffmpeg_bin
    AudioSegment.ffprobe = ffmpeg_bin
except Exception as e:
    pass

import speech_recognition as sr
from pydub import AudioSegment
import io

from fastapi import FastAPI, UploadFile, File, HTTPException, Form, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import chromadb
from sentence_transformers import SentenceTransformer
import google.generativeai as genai
import whisper
from deep_translator import GoogleTranslator
from dotenv import load_dotenv

load_dotenv()

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Constants
DATA_FILE = "tnsc_act_sections.json"
CHROMA_DB_PATH = "./chroma_db"
COLLECTION_NAME = "tnsc_act"
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"
GEMINI_MODEL_NAME = "gemini-3.5-flash"

# Global references
app = FastAPI(title="SahakarMitra API", description="AI assistant for Tamil Nadu Cooperative Societies")
embedding_model = None
chroma_client = None
collection = None
whisper_model = None
sections_data: List[dict] = []
sections_by_num: dict = {}

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AskRequest(BaseModel):
    question: Optional[str] = None
    query: Optional[str] = None
    prompt: Optional[str] = None
    lang: Optional[str] = 'en'
    language: Optional[str] = 'en'

class AskResponse(BaseModel):
    answer: str
    response: Optional[str] = None
    cited_section: Optional[str] = None
    section: Optional[str] = None
    retrieved_sections: List[dict]
    sections: Optional[List[dict]] = None
    translated_answer: Optional[str] = None

class VoiceResponse(BaseModel):
    question_text: str
    question: Optional[str] = None
    transcribed_text: Optional[str] = None
    answer: str
    response: Optional[str] = None
    cited_section: Optional[str] = None
    section: Optional[str] = None
    translated_answer: str
    translation: Optional[str] = None
    retrieved_sections: Optional[List[dict]] = None

def load_sections():
    global sections_data, sections_by_num
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            sections_data = json.load(f)
        sections_by_num = {}
        for item in sections_data:
            sec_key = str(item.get('section', '')).strip().lower()
            if sec_key:
                sections_by_num[sec_key] = item
        logger.info(f"Loaded {len(sections_data)} sections into memory.")

def embed_data(col):
    try:
        if not sections_data:
            load_sections()
            
        if not sections_data:
            logger.error(f"Data file {DATA_FILE} not found or empty!")
            return
            
        ids = []
        metadatas = []
        documents = []
        
        logger.info(f"Generating rich embeddings for {len(sections_data)} sections...")
        for i, item in enumerate(sections_data):
            sec_num = str(item.get('section', ''))
            title = str(item.get('title', ''))
            chapter = str(item.get('chapter', ''))
            body = str(item.get('text', ''))
            
            # Rich document text for high-accuracy embedding matching
            rich_text = f"Section {sec_num}: {title}\nChapter: {chapter}\n{body}"
            
            ids.append(f"sec_{i}")
            documents.append(rich_text)
            metadatas.append({
                "section": sec_num,
                "title": title,
                "chapter": chapter
            })
            
        batch_size = 64
        for i in range(0, len(documents), batch_size):
            batch_docs = documents[i:i+batch_size]
            batch_embs = embedding_model.encode(batch_docs).tolist()
            
            col.add(
                ids=ids[i:i+batch_size],
                embeddings=batch_embs,
                metadatas=metadatas[i:i+batch_size],
                documents=batch_docs
            )
        logger.info("Successfully populated ChromaDB with rich embeddings.")
    except Exception as e:
        logger.error(f"Failed to embed data: {e}")

@app.on_event("startup")
async def startup_event():
    global embedding_model, chroma_client, collection, whisper_model
    try:
        load_sections()
        
        logger.info(f"Loading sentence transformer model {EMBEDDING_MODEL_NAME}...")
        embedding_model = SentenceTransformer(EMBEDDING_MODEL_NAME)
        
        logger.info("Initializing ChromaDB...")
        chroma_client = chromadb.PersistentClient(path=CHROMA_DB_PATH)
        
        try:
            collection = chroma_client.get_collection(name=COLLECTION_NAME)
            count = collection.count()
            if count == 0:
                logger.info("Collection is empty. Re-embedding...")
                embed_data(collection)
            else:
                logger.info(f"Collection {COLLECTION_NAME} ready with {count} documents.")
        except Exception:
            logger.info("Creating new collection and embedding...")
            collection = chroma_client.create_collection(name=COLLECTION_NAME)
            embed_data(collection)
            
        gemini_api_key = os.environ.get("GEMINI_API_KEY")
        if not gemini_api_key:
            logger.warning("GEMINI_API_KEY environment variable not set.")
        else:
            genai.configure(api_key=gemini_api_key)
            
    except Exception as e:
        logger.error(f"Error during startup: {e}")
        raise

# ==========================================
# Comprehensive Tamil Spoken Number & Section Parser (1 - 182)
# ==========================================
TAMIL_NUM_MAP = {
    # 1 - 10
    'ஒன்று': 1, 'ஒன்னு': 1, 'ஒன்றாவது': 1, 'ஒன்னாவது': 1,
    'இரண்டு': 2, 'ரெண்டு': 2, 'ரண்டு': 2, 'இரண்டாவது': 2, 'ரெண்டாவது': 2,
    'மூன்று': 3, 'மூணு': 3, 'மூன்றாவது': 3, 'மூணாவது': 3,
    'நான்கு': 4, 'நாலு': 4, 'நான்காவது': 4, 'நாலா': 4,
    'ஐந்து': 5, 'அஞ்சு': 5, 'ஐந்தாவது': 5, 'அஞ்சாவது': 5,
    'ஆறு': 6, 'ஆறாவது': 6,
    'ஏழு': 7, 'ஏழாவது': 7,
    'எட்டு': 8, 'எட்டாவது': 8,
    'ஒன்பது': 9, 'ஒம்போது': 9, 'ஒன்பதாவது': 9,
    'பத்து': 10, 'பத்தாவது': 10,
    # 11 - 19
    'பதினொன்று': 11, 'பதினொன்னு': 11, 'பதினொன்றாவது': 11,
    'பன்னிரண்டு': 12, 'பனிரெண்டு': 12, 'பன்னிரெண்டு': 12, 'பன்னிரண்டாவது': 12,
    'பதிமூன்று': 13, 'பதின்மூன்று': 13, 'பதிமூணு': 13,
    'பதினான்கு': 14, 'பதினாங்கு': 14, 'பதினாலு': 14,
    'பதினைந்து': 15, 'பதினஞ்சு': 15,
    'பதினாறு': 16, 'பதினேழு': 17, 'பதினெட்டு': 18, 'பத்தொன்பது': 19,
    # Tens
    'இருபது': 20, 'முப்பது': 30, 'நாற்பது': 40, 'ஐம்பது': 50,
    'அறுபது': 60, 'எழுபது': 70, 'எண்பது': 80, 'தொண்ணூறு': 90, 'நூறு': 100
}

_TENS_BASES = [
    (20, ['இருபத்தி', 'இருபத்து', 'இருபத்த', 'இருவத்தி']),
    (30, ['முப்பத்தி', 'முப்பத்து', 'முப்பத்த']),
    (40, ['நாற்பத்தி', 'நாற்பத்து', 'நாற்பத்த']),
    (50, ['ஐம்பத்தி', 'ஐம்பத்து', 'ஐம்பத்த']),
    (60, ['அறுபத்தி', 'அறுபத்து', 'அறுபத்த']),
    (70, ['எழுபத்தி', 'எழுபத்து', 'எழுபத்த']),
    (80, ['எண்பத்தி', 'எண்பத்து', 'எண்பத்த']),
    (90, ['தொண்ணூற்றி', 'தொண்ணூற்று', 'தொண்ணூற்ற'])
]

_UNITS = [
    (1, ['ஒன்று', 'ஒன்னு', 'ஒன்றாவது', 'ஒன்னாவது']),
    (2, ['இரண்டு', 'ரெண்டு', 'ரண்டு', 'இரண்டாவது', 'ரெண்டாவது']),
    (3, ['மூன்று', 'மூணு', 'மூன்றாவது', 'மூணாவது']),
    (4, ['நான்கு', 'நாலு', 'நான்காவது', 'நாலா']),
    (5, ['ஐந்து', 'அஞ்சு', 'ஐந்தாவது']),
    (6, ['ஆறு', 'ஆறாவது']),
    (7, ['ஏழு', 'ஏழாவது']),
    (8, ['எட்டு', 'எட்டாவது']),
    (9, ['ஒன்பது', 'ஒம்போது', 'ஒன்பதாவது'])
]

for _t_val, _t_prefixes in _TENS_BASES:
    for _t_p in _t_prefixes:
        for _u_val, _u_words in _UNITS:
            _total = _t_val + _u_val
            for _u_w in _u_words:
                TAMIL_NUM_MAP[f'{_t_p} {_u_w}'] = _total
                TAMIL_NUM_MAP[f'{_t_p}{_u_w}'] = _total
            if _u_val == 1:
                TAMIL_NUM_MAP[f'{_t_p}யொன்று'] = _total
            elif _u_val == 2:
                TAMIL_NUM_MAP[f'{_t_p}ரண்டு'] = _total
                TAMIL_NUM_MAP[f'{_t_p}ரெண்டு'] = _total
            elif _u_val == 5:
                TAMIL_NUM_MAP[f'{_t_p}ந்து'] = _total
                TAMIL_NUM_MAP[f'{_t_p}ஞ்சு'] = _total
            elif _u_val == 7:
                TAMIL_NUM_MAP[f'{_t_p}யேழு'] = _total
            elif _u_val == 8:
                TAMIL_NUM_MAP[f'{_t_p}யெட்டு'] = _total

_SANDHI_SUFFIXES = [
    ('த்தொன்று', 1), ('த்தொன்னு', 1),
    ('த்திரண்டு', 2), ('த்திரெண்டு', 2), ('த்திர', 2),
    ('த்துமூன்று', 3), ('த்துமூணு', 3),
    ('த்துநான்கு', 4), ('த்துநாலு', 4),
    ('த்தைந்து', 5), ('த்தைஞ்சு', 5), ('த்தஞ்சு', 5),
    ('த்தாறு', 6),
    ('த்தேழு', 7),
    ('த்தெட்டு', 8),
    ('த்தொன்பது', 9)
]

_BASE_TENS_PREFIX = [
    ('இருப', 20), ('முப்ப', 30), ('நாற்ப', 40),
    ('ஐம்ப', 50), ('அறுப', 60), ('எழுப', 70),
    ('எண்ப', 80), ('தொண்ணூற', 90)
]

for _b_prefix, _b_val in _BASE_TENS_PREFIX:
    for _s_suffix, _s_val in _SANDHI_SUFFIXES:
        _tot = _b_val + _s_val
        TAMIL_NUM_MAP[f'{_b_prefix}{_s_suffix}'] = _tot

_PHONETIC_SPEECH_MAP = {
    'நுப்பத்தி இரண்டு': 32, 'நுப்பத்திரண்டு': 32, 'நூப்பத்தி இரண்டு': 32, 'நுப்பத்து இரண்டு': 32,
    'முப்பத்து ரெண்டு': 32, 'முப்பத்தி ரெண்டு': 32, 'முப்பது இரண்டு': 32, 'முப்பத்தெரண்டு': 32,
    'நாப்பத்தி மூன்று': 43, 'நாப்பத்து மூன்று': 43, 'நாப்பத்திரண்டு': 42, 'நாப்பத்தி இரண்டு': 42, 'நாப்பத்து ஒன்று': 41,
    'அம்பத்தி மூன்று': 53, 'அம்பத்து மூன்று': 53, 'அம்பத்தி ஐந்து': 55, 'ஐம்பத்தி மூன்றி': 53, 'அம்பத்து இரண்டு': 52,
    'இருவத்தி இரண்டு': 22, 'இருவத்து இரண்டு': 22, 'இருவாடு': 20, 'இருவத்தி ஒன்று': 21, 'இருவத்தி ஐந்து': 25,
    'பிரிவே நுப்பத்தி இரண்டு': 32, 'பெரிவு முப்பத்திரண்டு': 32, 'பெரிவு 32': 32
}
TAMIL_NUM_MAP.update(_PHONETIC_SPEECH_MAP)

SORTED_TAMIL_NUM_KEYS = sorted(TAMIL_NUM_MAP.keys(), key=len, reverse=True)

def is_tamil_or_non_ascii(text: str) -> bool:
    return any('\u0b80' <= char <= '\u0bff' for char in text)

def extract_section_numbers_from_query(query: str) -> List[str]:
    """Robustly extracts Act section numbers (1 - 182) from English digits, Tamil digits, and Tamil spoken words."""
    if not query:
        return []
        
    found = []
    clean_q = query.lower()
    
    # 1. Regex for explicit Section mentions with digits (e.g. section 32, sec 32, பிரிவு 32, பிரிவு-32, செக்ஷன் 32, பிரிவு எண் 32)
    patterns = [
        r'(?:section|sec|sec\.|s\.|under section|section number|பிரிவு|செக்ஷன்|விதி|சட்டம் பிரிவு|பிரிவு எண்|பிரிவு-)\s*[:#-]?\s*([0-9]+[a-zA-Z\-]*)',
        r'\bsec\s*([0-9]+[a-zA-Z\-]*)',
        r'\bsection\s*([0-9]+[a-zA-Z\-]*)',
    ]
    for p in patterns:
        matches = re.findall(p, clean_q)
        for m in matches:
            clean_m = m.strip().lower()
            if clean_m not in found:
                found.append(clean_m)
                
    # 2. Check for spoken Tamil words for numbers (e.g. முப்பத்து இரண்டு, முப்பத்திரண்டு, இருபத்தைந்து, எண்பது, நூற்று முப்பத்து ஏழு)
    for k in SORTED_TAMIL_NUM_KEYS:
        if k in query:
            val_str = str(TAMIL_NUM_MAP[k])
            if val_str not in found:
                found.append(val_str)
                break
                
    # 3. Check for standalone numbers in query if still not found and length is short
    if not found:
        nums = re.findall(r'\b(\d{1,3})\b', clean_q)
        for n in nums:
            if 1 <= int(n) <= 182 and n not in found:
                found.append(n)
                
    return found

def hybrid_retrieve(query_english: str, raw_query: str, top_k: int = 5) -> List[dict]:
    retrieved = []
    seen_sections = set()
    
    # 1. Exact Section Lookup if user mentions a section number
    sec_nums = extract_section_numbers_from_query(raw_query) + extract_section_numbers_from_query(query_english)
    for sec_num in sec_nums:
        sec_item = sections_by_num.get(sec_num)
        if not sec_item:
            # Try without suffix e.g. 33-a -> 33
            base_num = re.sub(r'[^0-9]', '', sec_num)
            sec_item = sections_by_num.get(base_num)
        if sec_item:
            sec_val = str(sec_item.get('section', ''))
            if sec_val not in seen_sections:
                seen_sections.add(sec_val)
                retrieved.append({
                    "section": sec_val,
                    "title": sec_item.get('title', ''),
                    "text": sec_item.get('text', '')
                })
    
    # 2. Semantic Vector Search via ChromaDB
    try:
        query_emb = embedding_model.encode([query_english]).tolist()[0]
        results = collection.query(
            query_embeddings=[query_emb],
            n_results=min(top_k + 3, len(sections_data))
        )
        if results['documents'] and len(results['documents'][0]) > 0:
            for i in range(len(results['documents'][0])):
                doc_text = results['documents'][0][i]
                metadata = results['metadatas'][0][i]
                sec_val = str(metadata.get('section', ''))
                
                if sec_val not in seen_sections:
                    seen_sections.add(sec_val)
                    # Find original clean text from sections_data if possible
                    clean_text = doc_text
                    if sec_val in sections_by_num:
                        clean_text = sections_by_num[sec_val].get('text', doc_text)
                        
                    retrieved.append({
                        "section": sec_val,
                        "title": metadata.get('title', ''),
                        "text": clean_text
                    })
    except Exception as e:
        logger.error(f"Semantic search failed: {e}")
        
    # 3. Keyword scoring fallback/supplement for farmer terms
    farmer_keywords = ['farmer', 'agriculture', 'crop', 'loan', 'credit', 'milk', 'dairy', 'fertilizer', 'subsidy', 'member', 'election', 'meeting', 'audit', 'expel', 'board']
    matched_words = [kw for kw in farmer_keywords if kw in query_english.lower()]
    if matched_words and len(retrieved) < top_k:
        for item in sections_data:
            sec_val = str(item.get('section', ''))
            if sec_val not in seen_sections:
                combined_text = f"{item.get('title', '')} {item.get('text', '')}".lower()
                if any(kw in combined_text for kw in matched_words):
                    seen_sections.add(sec_val)
                    retrieved.append({
                        "section": sec_val,
                        "title": item.get('title', ''),
                        "text": item.get('text', '')
                    })
            if len(retrieved) >= top_k + 2:
                break
                
    return retrieved[:top_k]

import speech_recognition as sr
from pydub import AudioSegment
import io

# Multi-model pool for automatic 429 quota rotation and maximum availability
MODEL_FALLBACK_POOL = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
    "gemini-3.5-flash",
    "gemini-3.7-flash"
]

def generate_with_fallback(prompt: Any, system_instruction: Optional[str] = None) -> str:
    """Tries models in order from the fallback pool to smoothly handle 429 rate/quota limits."""
    last_error = None
    for model_name in MODEL_FALLBACK_POOL:
        try:
            if system_instruction:
                model = genai.GenerativeModel(model_name=model_name, system_instruction=system_instruction)
            else:
                model = genai.GenerativeModel(model_name=model_name)
            
            if isinstance(prompt, list):
                response = model.generate_content(prompt)
            else:
                response = model.generate_content(prompt)
                
            if response.text and response.text.strip():
                return response.text.strip()
        except Exception as e:
            err_str = str(e)
            logger.warning(f"Model {model_name} quota/error: {err_str[:120]}")
            last_error = e
            continue
            
    raise last_error or RuntimeError("All Gemini candidate models were unavailable.")

def translate_to_tamil(text: str) -> str:
    """Translates legal and regulatory answers to high quality natural Tamil using Gemini multi-model pool with fallback."""
    if not text or not text.strip():
        return ""
    try:
        if os.environ.get("GEMINI_API_KEY"):
            prompt = (
                "Translate the following answer into fluent, simple, respectful, and natural Tamil (தமிழ்) "
                "suitable for Tamil Nadu farmers and cooperative society members. "
                "Retain all legal section numbers clearly (e.g. 'பிரிவு 33', 'பிரிவு 114'). "
                "Do NOT add introductory chatter, just provide the clean Tamil translation.\n\n"
                f"Content to translate:\n{text}"
            )
            tamil_text = generate_with_fallback(prompt)
            if tamil_text:
                return tamil_text
    except Exception as e:
        logger.warning(f"Gemini Tamil translation failed: {e}")

    try:
        translator = GoogleTranslator(source='en', target='ta')
        chunks = [text[i:i+1500] for i in range(0, len(text), 1500)]
        translated_chunks = [translator.translate(c) for c in chunks if c.strip()]
        return "\n\n".join(translated_chunks)
    except Exception as e:
        logger.warning(f"GoogleTranslator fallback failed: {e}")
        return text

def convert_to_wav_direct(input_file: str, output_wav: str) -> bool:
    """Converts any audio container (webm, ogg, mp4, mp3) to clean 16kHz mono WAV using ffmpeg binary."""
    try:
        if not os.path.exists(ffmpeg_bin):
            return False
        cmd = [ffmpeg_bin, "-y", "-i", input_file, "-ac", "1", "-ar", "16000", output_wav]
        res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return res.returncode == 0 and os.path.exists(output_wav) and os.path.getsize(output_wav) > 0
    except Exception as e:
        logger.warning(f"ffmpeg conversion notice: {e}")
        return False

def transcribe_audio_multi_engine(file_path: str, target_lang: str = 'ta') -> str:
    """Multi-layer speech recognition specifically optimized for Tamil and English audio capture."""
    wav_temp = f"{file_path}.wav"
    
    # 1. Google Speech-to-Text (ta-IN primary with en-IN fallback)
    try:
        if convert_to_wav_direct(file_path, wav_temp):
            r = sr.Recognizer()
            with sr.AudioFile(wav_temp) as source:
                audio_data = r.record(source)
                if target_lang == 'ta':
                    try:
                        text = r.recognize_google(audio_data, language="ta-IN")
                        if text and text.strip():
                            logger.info(f"Google Speech-to-Text (ta-IN) succeeded: '{text.strip()}'")
                            return text.strip()
                    except Exception:
                        pass
                    try:
                        text = r.recognize_google(audio_data, language="en-IN")
                        if text and text.strip():
                            logger.info(f"Google Speech-to-Text (en-IN fallback) succeeded: '{text.strip()}'")
                            return text.strip()
                    except Exception:
                        pass
                else:
                    try:
                        text = r.recognize_google(audio_data, language="en-IN")
                        if text and text.strip():
                            logger.info(f"Google Speech-to-Text (en-IN) succeeded: '{text.strip()}'")
                            return text.strip()
                    except Exception:
                        pass
    except Exception as e:
        logger.info(f"Google Speech-to-Text engine step: {e}")
    finally:
        if os.path.exists(wav_temp):
            try:
                os.remove(wav_temp)
            except Exception:
                pass

    # 2. Whisper with explicit language='ta'
    global whisper_model
    try:
        if whisper_model is None:
            logger.info("Loading Whisper model (base)...")
            whisper_model = whisper.load_model("base")
        w_res = whisper_model.transcribe(file_path, language="ta" if target_lang == 'ta' else None, task="transcribe")
        text = (w_res.get("text") or "").strip()
        if text and len(text) > 1:
            logger.info(f"Whisper transcribe succeeded: '{text}'")
            return text
    except Exception as we:
        logger.warning(f"Whisper transcribe engine step: {we}")

    # 3. Gemini Multimodal Audio Transcription
    try:
        if os.environ.get("GEMINI_API_KEY"):
            uploaded_file = genai.upload_file(file_path)
            prompt = (
                "Listen to this audio carefully. It contains speech from a user or farmer in Tamil Nadu. "
                "Transcribe the spoken words accurately in Tamil script (தமிழ்) if spoken in Tamil, or in English if spoken in English. "
                "Return ONLY the clean transcribed sentence without any quotes or explanations."
            )
            g_res = generate_with_fallback([prompt, uploaded_file])
            try:
                genai.delete_file(uploaded_file.name)
            except Exception:
                pass
            if g_res and g_res.strip():
                logger.info(f"Gemini Multimodal audio transcribe succeeded: '{g_res.strip()}'")
                return g_res.strip()
    except Exception as ge:
        logger.warning(f"Gemini audio transcription engine step: {ge}")

    return ""

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/ask", response_model=AskResponse)
@app.post("/ask_tnsc", response_model=AskResponse)
@app.post("/api/ask", response_model=AskResponse)
async def ask_question(request: AskRequest):
    try:
        raw_query = (request.question or request.query or request.prompt or "").strip()
        if not raw_query:
            raise HTTPException(status_code=400, detail="Question cannot be empty.")
            
        user_lang = request.lang or request.language or 'en'
        is_tamil_input = is_tamil_or_non_ascii(raw_query) or (user_lang == 'ta')
        
        query_english = raw_query
        if is_tamil_or_non_ascii(raw_query):
            try:
                query_english = GoogleTranslator(source='auto', target='en').translate(raw_query)
                logger.info(f"Translated query to English for search: '{query_english}'")
            except Exception as e:
                logger.warning(f"Translation to English failed: {e}")
                query_english = raw_query
        
        # Hybrid retrieval
        retrieved_sections = hybrid_retrieve(query_english, raw_query, top_k=5)
        
        context_text = ""
        for sec in retrieved_sections:
            context_text += f"--- Section {sec['section']}: {sec['title']} ---\n{sec['text']}\n\n"
            
        # Tailor instruction based on requested language
        if is_tamil_input or user_lang == 'ta':
            system_instruction = (
                "You are SahakarMitra (சககாரமித்ரா), an expert AI legal and agricultural advisory assistant for the Tamil Nadu Cooperative Societies Act, 1983. "
                "The user is asking in TAMIL (தமிழ்). You MUST answer completely in clear, natural, respectful, and easily understandable TAMIL (தமிழ்) suitable for Tamil Nadu farmers and society members.\n\n"
                "RULES:\n"
                "1. Answer the question thoroughly and step-by-step in pure Tamil.\n"
                "2. ALWAYS cite the exact section numbers in Tamil (e.g. 'பிரிவு 33', 'பிரிவு 114', 'பிரிவு 32').\n"
                "3. Explain all rights, loan/credit conditions, membership rules, and procedures clearly in simple farmer-friendly language.\n"
                "4. ONLY if the question has nothing to do with cooperative societies or Tamil Nadu laws, respond in Tamil with: 'இது தமிழ்நாடு கூட்டுறவு சங்கங்கள் சட்டத்தின் கீழ் வரவில்லை.'"
            )
        else:
            system_instruction = (
                "You are SahakarMitra, an intelligent AI legal and regulatory assistant for the Tamil Nadu Cooperative Societies Act, 1983. "
                "Answer the user's question accurately in clear English, citing exact section numbers (e.g. 'Section 32', 'Section 33', 'Section 114'). "
                "Explain procedures step-by-step in accessible terms for farmers and members."
            )
        
        prompt = f"User Question: {raw_query}\n(English search context: {query_english})\n\nRetrieved Context from Tamil Nadu Cooperative Societies Act:\n{context_text}"
        
        answer_text = ""
        try:
            answer_text = generate_with_fallback(prompt, system_instruction=system_instruction)
        except Exception as llm_err:
            logger.error(f"All LLM models failed, using direct context fallback: {llm_err}")
            if retrieved_sections:
                top_sec = retrieved_sections[0]
                if is_tamil_input or user_lang == 'ta':
                    answer_text = f"தமிழ்நாடு கூட்டுறவு சங்கங்கள் சட்டம் **பிரிவு {top_sec['section']} ({top_sec['title']})**-இன் படி:\n\n{top_sec['text']}"
                else:
                    answer_text = f"According to **Section {top_sec['section']} ({top_sec['title']})** of the Tamil Nadu Cooperative Societies Act:\n\n{top_sec['text']}"
            else:
                answer_text = "இது தமிழ்நாடு கூட்டுறவு சங்கங்கள் சட்டத்தின் கீழ் வரவில்லை." if (is_tamil_input or user_lang == 'ta') else "This isn't covered in the Tamil Nadu Cooperative Societies Act."
        
        # Determine cited section
        cited_section = None
        for sec in retrieved_sections:
            s_num = str(sec['section'])
            if re.search(r'\bsection\s*' + re.escape(s_num) + r'\b', answer_text, re.IGNORECASE) or re.search(r'\bsec\s*' + re.escape(s_num) + r'\b', answer_text, re.IGNORECASE) or re.search(r'\bபிரிவு\s*' + re.escape(s_num) + r'\b', answer_text) or s_num in answer_text:
                cited_section = s_num
                break
        if not cited_section and retrieved_sections:
            cited_section = str(retrieved_sections[0]['section'])
            
        translated_ans = answer_text if (is_tamil_input or user_lang == 'ta') else translate_to_tamil(answer_text)
            
        return AskResponse(
            answer=answer_text,
            response=answer_text,
            cited_section=cited_section,
            section=cited_section,
            retrieved_sections=retrieved_sections,
            sections=retrieved_sections,
            translated_answer=translated_ans
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in /ask: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/voice", response_model=VoiceResponse)
@app.post("/voice_tnsc", response_model=VoiceResponse)
@app.post("/api/voice", response_model=VoiceResponse)
async def process_voice(
    request: Request,
    file: Optional[UploadFile] = File(None),
    audio: Optional[UploadFile] = File(None),
    audio_file: Optional[UploadFile] = File(None),
    voice: Optional[UploadFile] = File(None),
    blob: Optional[UploadFile] = File(None),
    data: Optional[UploadFile] = File(None),
    lang: Optional[str] = Form(None),
    language: Optional[str] = Form(None),
    live_text: Optional[str] = Form(None)
):
    uploaded_file = file or audio or audio_file or voice or blob or data
    
    if uploaded_file is None:
        try:
            form = await request.form()
            for key, val in form.items():
                if isinstance(val, UploadFile):
                    uploaded_file = val
                    break
        except Exception:
            pass
            
    if uploaded_file is None:
        raise HTTPException(status_code=422, detail="No audio file was uploaded. Supported field names: 'file', 'audio', 'audio_file', 'voice'.")
        
    target_lang = lang or language or request.query_params.get("lang") or request.query_params.get("language") or 'ta'
    
    filename = getattr(uploaded_file, 'filename', 'audio.webm') or 'audio.webm'
    temp_file_path = f"temp_{os.getpid()}_{filename}"
    
    try:
        with open(temp_file_path, "wb") as f:
            content = await uploaded_file.read()
            f.write(content)
            
        if os.path.getsize(temp_file_path) == 0:
            raise HTTPException(status_code=400, detail="Uploaded audio file is empty.")
            
        # Multi-engine Tamil speech recognition
        transcribed_raw = transcribe_audio_multi_engine(temp_file_path, target_lang=target_lang)
        
        # Fallback to browser live_text if audio was silent
        if not transcribed_raw and live_text and live_text.strip():
            transcribed_raw = live_text.strip()
            logger.info(f"Using browser live_text transcript: '{transcribed_raw}'")
            
        if not transcribed_raw:
            raise HTTPException(status_code=400, detail="Could not detect speech. Please speak clearly into the microphone.")
            
        logger.info(f"Final Transcribed Tamil/English Question: {transcribed_raw}")
        
        # Process query through RAG engine with target language
        ask_req = AskRequest(question=transcribed_raw, lang=target_lang)
        ask_res = await ask_question(ask_req)
        
        translated_answer = ask_res.translated_answer or ask_res.answer
            
        return VoiceResponse(
            question_text=transcribed_raw,
            question=transcribed_raw,
            transcribed_text=transcribed_raw,
            answer=ask_res.answer,
            response=ask_res.answer,
            cited_section=ask_res.cited_section,
            section=ask_res.cited_section,
            translated_answer=translated_answer,
            translation=translated_answer,
            retrieved_sections=ask_res.retrieved_sections
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in voice endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(temp_file_path):
            try:
                os.remove(temp_file_path)
            except Exception:
                pass

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)


