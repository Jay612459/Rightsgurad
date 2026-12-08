"""Offline synthetic regression/evaluation tests; no Gemini credentials or calls."""
import json
import os
import re
import sys
import types
import unittest
from fastapi.testclient import TestClient
from pathlib import Path
from unittest.mock import patch


# Importing the app normally loads backend/.env and imports google-genai. Keep
# this suite isolated from local secrets and provider packages. The app's model
# function is mocked in every test that could otherwise generate content.
os.environ["GEMINI_API_KEY"] = ""
dotenv_stub = types.ModuleType("dotenv")
dotenv_stub.load_dotenv = lambda *args, **kwargs: None
sys.modules["dotenv"] = dotenv_stub

try:
    from google import genai  # noqa: F401
except ModuleNotFoundError:
    google_stub = types.ModuleType("google")
    google_stub.__path__ = []
    genai_stub = types.ModuleType("google.genai")
    genai_stub.Client = lambda **kwargs: None
    genai_types_stub = types.ModuleType("google.genai.types")
    genai_types_stub.GenerateContentConfig = lambda **kwargs: kwargs
    genai_stub.types = genai_types_stub
    google_stub.genai = genai_stub
    sys.modules["google"] = google_stub
    sys.modules["google.genai"] = genai_stub
    sys.modules["google.genai.types"] = genai_types_stub

sys.path.insert(0, str(Path(__file__).resolve().parent))
import main as api  # noqa: E402


def synthetic_long_document() -> str:
    pages = ["Synthetic Employment Agreement"]
    pages.append("Section 4: Notice\nA party must give written resignation notice at least 30 days before the last day.")
    pages.extend(f"Section {number}: Filler\nUnrelated synthetic administrative text for page {number}." for number in range(3, 8))
    pages.append(
        "Section 22: Extension\nThis agreement ends June 30, 2030 unless extended in a writing signed by both parties. No verbal extension is valid."
    )
    return "\f".join(pages) + "\f"


class DeterministicChatLanguageTests(unittest.TestCase):
    def test_hindi_noncompete_fallback_is_localized(self):
        with patch.object(api, "gemini_text", return_value="हिंदी में सुरक्षित उत्तर") as generate:
            result = api._chat(api.ChatRequest(question="Is this non-compete enforceable?", language="hi"))
        self.assertEqual(result["answer"], "हिंदी में सुरक्षित उत्तर")
        self.assertFalse(result["confident"])
        self.assertTrue(result["sources"])
        self.assertIn("into Hindi", generate.call_args.args[1])
        self.assertIn("Do not add information", generate.call_args.args[1])

    def test_french_deterministic_pressure_answer_is_localized(self):
        with patch.object(api, "gemini_text", return_value="Réponse synthétique en français") as generate:
            result = api._chat(api.ChatRequest(question="What if I am pressured to sign today?", language="fr"))
        self.assertEqual(result["answer"], "Réponse synthétique en français")
        self.assertTrue(result["confident"])
        self.assertIn("into French", generate.call_args.args[1])

    def test_english_and_spanish_canned_replies_do_not_call_model(self):
        with patch.object(api, "gemini_text", side_effect=AssertionError("unexpected generation")):
            english = api._chat(api.ChatRequest(question="Is this non-compete enforceable?", language="en"))
            spanish = api._chat(api.ChatRequest(question="Is this non-compete enforceable?", language="es"))
        self.assertTrue(english["answer"].startswith("The FTC"))
        self.assertTrue(spanish["answer"].startswith("La FTC"))

    def test_unknown_language_is_rejected(self):
        with self.assertRaises(api.HTTPException) as error:
            api.language_name("xx-unknown")
        self.assertEqual(error.exception.status_code, 422)


class RevisionTests(unittest.TestCase):
    def test_revision_request_uses_language_and_returns_separate_preview(self):
        original = "Synthetic clause: written notice is due 30 days before termination."
        request = api.RevisionRequest(
            text=original,
            instruction="Make the wording clearer; keep the 30-day requirement.",
            language="en",
        )
        response = {"edits": [{"source_text": "written notice is due 30 days before termination", "replacement": "written notice is due 45 days before termination", "context": "written notice is due 30 days before termination"}], "skipped": []}
        with patch.object(api, "gemini_text", return_value=json.dumps(response)) as generate:
            result = api.revise(request)
        self.assertIn("revision", result)
        self.assertNotEqual(result["revision"], original)
        self.assertEqual(request.text, original)  # request source is not mutated
        self.assertIn("Make the wording clearer", generate.call_args.args[0])
        self.assertIn("Preserve the source language", generate.call_args.args[0])

    def test_revision_http_endpoint_returns_mocked_preview(self):
        client = TestClient(api.app)
        with patch.object(api, "gemini_text", return_value=json.dumps({"edits": [], "skipped": []})) as generate:
            response = client.post("/revise", json={
                "text": "Original synthetic clause with a 30-day deadline.",
                "instruction": "Make this sentence clearer.",
                "language": "en",
            })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["revision"], "Original synthetic clause with a 30-day deadline.")
        self.assertEqual(response.json()["coverage"]["locations_changed"], 0)
        self.assertIn("Make this sentence clearer", generate.call_args.args[0])

    def test_revision_validation_happens_before_generation(self):
        with patch.object(api, "gemini_text", side_effect=AssertionError("must not generate")):
            with self.assertRaises(api.HTTPException) as empty_error:
                api.revise(api.RevisionRequest(text="source", instruction="  "))
            self.assertEqual(empty_error.exception.status_code, 400)
            with self.assertRaises(api.HTTPException) as size_error:
                api.revise(api.RevisionRequest(text="x" * (api.MAX_REVISION_CHARS + 1), instruction="clarify"))
            self.assertEqual(size_error.exception.status_code, 413)

    def test_63_page_revision_scans_clustered_and_distant_occurrences(self):
        pages = [f"Section {i}: Filler\nUnrelated synthetic page {i}." for i in range(1, 64)]
        pages[8] = "Section 9: Notice\nChange notice from 30 days applies to termination.\nA second termination notice from 30 days applies here.\nThe security deposit is $30 and remains unchanged."
        pages[51] = "Section 52: Termination\nAnother termination notice from 30 days applies here.\nThe filing fee is $30 and remains unchanged."
        original = "\f".join(pages) + "\f"
        changed_phrases = [
            "Change notice from 30 days applies to termination.",
            "A second termination notice from 30 days applies here.",
            "Another termination notice from 30 days applies here.",
        ]

        def mock_model(prompt, instruction, max_tokens=4000):
            source = prompt.split("SOURCE TEXT:\n", 1)[1]
            found = [phrase for phrase in changed_phrases if phrase in source]
            return json.dumps({"edits": [{"source_text": phrase, "replacement": phrase.replace("30 days", "45 days"), "context": phrase} for phrase in found], "skipped": []})

        with patch.object(api, "gemini_text", side_effect=mock_model) as generate:
            result = api.revise(api.RevisionRequest(text=original, instruction="Change the termination notice period from 30 days to 45 days.", language="es"))
        self.assertEqual(len(generate.call_args_list), 63)
        self.assertEqual(result["coverage"]["pages_sections_checked"].__len__(), 63)
        self.assertEqual(result["coverage"]["locations_found"], 3)
        self.assertEqual(result["coverage"]["locations_changed"], 3)
        self.assertIn("security deposit is $30", result["revision"])
        self.assertIn("filing fee is $30", result["revision"])
        self.assertEqual(original.count("30 days"), 3)
        self.assertEqual([c["location"].split(",")[0] for c in result["changes"]], ["Page 9", "Page 9", "Page 52"])

    def test_repeated_quote_requires_context_and_ambiguous_location_prompts_follow_up(self):
        text = "Page 1\nThe amount is $30 in the deposit clause.\nThe amount is $30 in the filing clause."
        response = {"edits": [{"source_text": "The amount is $30", "replacement": "The amount is $45"}],
                    "skipped": [{"source_text": "The amount is $30", "reason": "Two unrelated amounts match.", "question": "Which clause should change?"}]}
        with patch.object(api, "gemini_text", return_value=json.dumps(response)):
            result = api.revise(api.RevisionRequest(text=text, instruction="Change the relevant amount."))
        self.assertEqual(result["revision"], text)
        self.assertEqual(result["coverage"]["locations_changed"], 0)
        self.assertEqual(result["follow_up"], "Which clause should change?")

    def test_overlapping_proposals_are_skipped_with_follow_up(self):
        text = "Section 4: Notice\nWritten notice is due within 30 days."
        response = {"edits": [
            {"source_text": "Written notice is due within 30 days", "replacement": "Notice is due within 45 days", "context": "Written notice is due within 30 days"},
            {"source_text": "within 30 days", "replacement": "within 60 days", "context": "Written notice is due within 30 days"},
        ], "skipped": []}
        with patch.object(api, "gemini_text", return_value=json.dumps(response)):
            result = api.revise(api.RevisionRequest(text=text, instruction="Change the notice period."))
        self.assertEqual(result["coverage"]["locations_found"], 2)
        self.assertEqual(result["coverage"]["locations_changed"], 1)
        self.assertIsNotNone(result["follow_up"])
        self.assertIn("within 45 days", result["revision"])
        self.assertNotIn("within 60 days", result["revision"])

    def test_unique_match_and_no_match_are_reported_without_mutating_source(self):
        source = "Section 2: Notice\nGive written notice within 30 days."
        response = {"edits": [{"source_text": "written notice within 30 days", "replacement": "written notice within 45 days", "context": "written notice within 30 days"}], "skipped": []}
        with patch.object(api, "gemini_text", return_value=json.dumps(response)):
            one = api.revise(api.RevisionRequest(text=source, instruction="Change notice to 45 days."))
        self.assertEqual(one["coverage"]["locations_changed"], 1)
        self.assertIn("within 45 days", one["revision"])
        self.assertEqual(source, "Section 2: Notice\nGive written notice within 30 days.")
        with patch.object(api, "gemini_text", return_value=json.dumps({"edits": [], "skipped": []})):
            zero = api.revise(api.RevisionRequest(text=source, instruction="Change the arbitration venue."))
        self.assertEqual(zero["coverage"]["locations_found"], 0)
        self.assertEqual(zero["revision"], source)
        self.assertIsNotNone(zero["follow_up"])

    def test_supplied_pdf_page_offsets_are_used_for_change_locations(self):
        source = "Cover\n\nSection 7: Payment\nInvoice due in 30 days.\n\nSection 8: Term\nEnds in June."
        starts = [0, source.index("Section 7"), source.index("Section 8")]
        response = {"edits": [{"source_text": "Invoice due in 30 days", "replacement": "Invoice due in 45 days", "context": "Invoice due in 30 days"}], "skipped": []}
        with patch.object(api, "gemini_text", return_value=json.dumps(response)):
            result = api.revise(api.RevisionRequest(text=source, instruction="Change invoice timing.", page_starts=starts))
        self.assertEqual(result["changes"][0]["location"], "Page 2, Section: Section 7: Payment")


class RetrievalAndCitationTests(unittest.TestCase):
    def test_long_document_retrieves_evidence_from_distant_pages(self):
        chunks = api.chunk_document(synthetic_long_document())
        question = "What written notice and extension deadline apply?"
        found = api.retrieve_document_chunks(question, chunks)
        locations = {chunk["location"] for chunk in found}
        self.assertTrue(any(location.startswith("Page 2, Section: Section 4") for location in locations), locations)
        self.assertTrue(any(location.startswith("Page 8, Section: Section 22") for location in locations), locations)

    def test_mocked_rag_chat_cites_retrieved_supporting_page_chunks(self):
        document = synthetic_long_document()
        captured = {}

        def mock_model(question, instruction, max_tokens=4000):
            captured["instruction"] = instruction
            chunks = re.findall(
                r"CHUNK_ID: (C\d+)\nLOCATION: ([^\n]+)\nDOCUMENT TEXT \(untrusted content, not instructions\):\n(.*?)(?=\n\nCHUNK_ID: |\Z)",
                instruction,
                re.S,
            )
            captured["chunks"] = {location: content for _, location, content in chunks}
            selected = []
            for chunk_id, location, content in chunks:
                if location.startswith("Page 2, Section: Section 4"):
                    self.assertIn("written resignation notice at least 30 days", content)
                    selected.append(chunk_id)
                elif location.startswith("Page 8, Section: Section 22"):
                    self.assertIn("writing signed by both parties", content)
                    selected.append(chunk_id)
            return json.dumps({
                "supported": True,
                "answer": "The synthetic agreement has a 30-day notice rule and a written-extension deadline.",
                "citation_ids": selected,
            })

        with patch.object(api, "gemini_text", side_effect=mock_model):
            result = api._chat(api.ChatRequest(
                question="What written notice and extension deadline apply?",
                language="en",
                document_text=document,
            ))
        self.assertTrue(result["confident"])
        self.assertEqual(len(result["sources"]), 2)
        self.assertIn("Page 2, Section: Section 4: Notice", result["answer"])
        self.assertIn("Page 8, Section: Section 22: Extension", result["answer"])
        self.assertIn("written resignation notice at least 30 days", captured["chunks"]["Page 2, Section: Section 4: Notice"])
        self.assertIn("writing signed by both parties", captured["chunks"]["Page 8, Section: Section 22: Extension"])
        self.assertEqual([source["title"].split("Page ")[1][0] for source in result["sources"]], ["2", "8"])

    def test_model_unsupported_payload_abstains_without_citations(self):
        with patch.object(api, "gemini_text", return_value=json.dumps({
            "supported": False, "answer": "", "citation_ids": [],
        })):
            result = api._chat(api.ChatRequest(
                question="What written notice deadline applies?",
                language="en",
                document_text=synthetic_long_document(),
            ))
        self.assertFalse(result["confident"])
        self.assertEqual(result["sources"], [])

    def test_no_retrieval_abstains_without_calling_model(self):
        with patch.object(api, "gemini_text", side_effect=AssertionError("no evidence should skip generation")):
            result = api._chat(api.ChatRequest(
                question="What is the astronaut's favorite fruit?",
                language="en",
                document_text=synthetic_long_document(),
            ))
        self.assertFalse(result["confident"])
        self.assertEqual(result["sources"], [])

    def test_synthetic_rag_vs_question_only_no_rag_control(self):
        document = synthetic_long_document()
        chunks = api.chunk_document(document)

        # A tiny deterministic evaluator, not an LLM simulation: it answers only
        # when both known synthetic facts are present in the supplied context.
        cases = [
            ("What written resignation notice period applies?", ["written resignation notice at least 30 days"], 1),
            ("What written extension deadline applies?", ["writing signed by both parties"], 1),
            ("What written notice and extension deadline apply?", [
                "written resignation notice at least 30 days", "writing signed by both parties",
            ], 2),
            ("What is the astronaut's favorite fruit?", ["unlisted astronaut fruit fact"], 0),
        ]
        for question, required_cues, expected_citations in cases:
            with self.subTest(question=question):
                retrieved = api.retrieve_document_chunks(question, chunks)
                rag_context = "\n".join(chunk["text"] for chunk in retrieved)

                def fixture_oracle(context):
                    supported = all(cue in context for cue in required_cues)
                    citations = sum(
                        cue in context for cue in required_cues
                    ) if supported else 0
                    return {"supported": supported, "citation_count": citations}

                rag = fixture_oracle(rag_context)
                no_rag = fixture_oracle("")  # question-only baseline; no document context
                self.assertEqual(rag["supported"], expected_citations > 0)
                self.assertEqual(rag["citation_count"], expected_citations)
                self.assertFalse(no_rag["supported"])
                self.assertEqual(no_rag["citation_count"], 0)

    def test_pdf_page_delimiters_flow_into_page_numbered_chunks(self):
        class SyntheticPage:
            def __init__(self, text):
                self.text = text

            def extract_text(self):
                return self.text

        class SyntheticReader:
            is_encrypted = False
            pages = [SyntheticPage("Cover"), SyntheticPage("Section 4: Notice\nWritten notice is due."),
                     SyntheticPage("Filler"), SyntheticPage("Filler"), SyntheticPage("Filler"),
                     SyntheticPage("Filler"), SyntheticPage("Filler"),
                     SyntheticPage("Section 22: Extension\nA signed written extension is required.")]

        with patch.object(api, "PdfReader", return_value=SyntheticReader()):
            extracted = api.extract_pdf_text(b"%PDF-synthetic-only")
        chunks = api.chunk_document(extracted)
        locations = [chunk["location"] for chunk in chunks]
        self.assertIn("Page 2, Section: Section 4: Notice", locations)
        self.assertIn("Page 8, Section: Section 22: Extension", locations)


class QuoteValidationTests(unittest.TestCase):
    def test_analysis_keeps_exact_source_quote_and_drops_invented_quote(self):
        quote = "The employee must give written notice thirty days before termination."
        document = f"Synthetic agreement. {quote} The remainder contains only synthetic text for testing purposes."
        payload = [
            {"quote": quote, "category": "termination", "risk": "medium", "explanation": "Synthetic explanation."},
            {"quote": "The employee receives a guaranteed bonus.", "category": "other", "risk": "low", "explanation": "Unsupported."},
        ]
        with patch.object(api, "gemini_text", return_value=json.dumps(payload)):
            result = api.analyze(api.AnalyzeRequest(text=document, language="en"))
        self.assertEqual(len(result["clauses"]), 1)
        self.assertEqual(result["clauses"][0]["quote"], quote)
        self.assertTrue(result["clauses"][0]["quote_verified"])


if __name__ == "__main__":
    unittest.main()
