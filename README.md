# RightsGuard (week 1 thin slice)

## Run the backend
    cd backend
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env        # then put your API key in .env
    uvicorn main:app --reload

## Run the frontend
Open frontend/index.html in a browser (backend must be running on port 8000).

## Week 1 goal
Paste an NDA -> see ranked clauses with explanations -> click one to highlight its exact text.

## Who does what next
- Front end: PDF upload, nicer layout
- Back end: swap prompt categories to match CUAD, add PDF/OCR
- ML/prompts: test on 5 public NDAs, tune risk levels, try other languages
- Evaluation: build eval/ files, recruit native speakers
