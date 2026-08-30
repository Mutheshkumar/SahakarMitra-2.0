# SahakarMitra Backend

## Setup
1. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Set the Gemini API key in `.env`:
   ```bash
   cp .env.example .env
   # Edit .env and add your key
   ```
4. Run the server:
   ```bash
   python main.py
   ```

## Test
Run the test script:
```bash
python test_backend.py
```
