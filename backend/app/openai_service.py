import json
import base64
import os
from openai import OpenAI
from app.config import settings

class OpenAIService:
    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY
        if self.api_key:
            self.client = OpenAI(api_key=self.api_key)
        else:
            self.client = None
            print("[OpenAIService] WARNING: No OPENAI_API_KEY found. Mock analysis active.")

    def analyze_work(self, file_content: str, title: str, work_type: str, creator_type: str, description: str = "", image_base64: str = None) -> dict:
        """
        Analyzes the uploaded work using OpenAI GPT-4o.
        If no API key is set, returns an elegant mock report in English.
        """
        if not self.client:
            return self._generate_mock_analysis(title, work_type, creator_type)

        # Build category-specific evaluation guidelines
        category_prompt = ""
        if creator_type in ("Writer / Poet", "Writer", "Poet"):
            category_prompt = """
            Evaluation Criteria (Writer / Poet):
            1. Originality: Uniqueness of creative ideas and style.
            2. Emotional Depth: Resonance, authenticity, and emotional impact on the reader.
            3. Language Quality: Flow, vocabulary, structure, and literary power.
            4. Imagery: Metaphors, vivid descriptions, and sensory richness.
            5. Rhythm / Flow: Cadence, structural harmony, and reading melody.
            6. Theme Consistency: Maintaining the central idea or core theme.
            7. Cultural Value: Social, historical, or intellectual depth.
            8. Audience Potential: Appeal and potential positioning in the literary market.
            """
        elif creator_type in ("Visual Artist", "Artist"):
            category_prompt = """
            Evaluation Criteria (Visual Artist):
            1. Originality: Uniqueness of the artistic voice and aesthetic.
            2. Composition: Placement, balance, and spatial harmony of visual elements.
            3. Color Use: Selection, dialogue, and emotional resonance of the color palette.
            4. Visual Coherence: Consistency of style and technique across the piece.
            5. Emotional Effect: Emotional connection established with the viewer.
            6. Style Consistency: Structural maturity of the signature aesthetic.
            7. Market Potential: Collectibility and gallery appeal.
            """
        else: # Content Creator / General
            category_prompt = """
            Evaluation Criteria (Content Creator):
            1. Message Clarity: Core concept successfully communicated to the audience.
            2. Original Perspective: Distinct narrative angle or viewpoint.
            3. Audience Value: Utility, entertainment, or education provided.
            4. Storytelling: Engaging structure, pacing, and flow.
            5. Consistency: Cohesion in tone and voice.
            6. Platform Suitability: Adaptability to specific social platforms and formats.
            7. Visual Clarity: Clean delivery of media assets.
            """

        system_instruction = f"""
        You are the Chief Creative Evaluator for 'Gifted Score'. Your mission is to analyze creative works
        and reveal their true "Creative Value", entirely independent of their popularity, views, or social media stats.

        Work Details:
        - Title: {title}
        - Work Type: {work_type}
        - Creator Category: {creator_type}
        - Description: {description}

        {category_prompt}

        CRITICAL ETHICAL RULE:
        Never use harsh, insulting, or discouraging language! Do not diminish the creator's passion.
        Provide constructive, encouraging, and highly professional critique.
        Instead of saying "Your work is weak" or "poor quality", frame it constructively:
        "Your strongest areas are emotional depth and originality. Your development areas are structural consistency."

        OUTPUT FORMAT:
        Return ONLY a valid JSON object. Do not include any extra markdown formatting, code block markers, or commentary.
        The JSON must strictly contain the following fields in English:
        {{
            "originality_score": (integer 0-100),
            "depth_score": (integer 0-100),
            "technical_score": (integer 0-100),
            "consistency_score": (integer 0-100),
            "emotional_impact_score": (integer 0-100),
            "cultural_value_score": (integer 0-100),
            "visibility_potential_score": (integer 0-100),
            "summary": "A cohesive, sophisticated, and highly encouraging creative summary of the work (in English, minimum 3 sentences).",
            "strengths": ["Strength 1", "Strength 2", "Strength 3"],
            "weaknesses": ["Development Area 1", "Development Area 2", "Development Area 3"],
            "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3", "Recommendation 4"]
        }}
        """

        try:
            if image_base64:
                user_content = [
                    {
                        "type": "text",
                        "text": f"Here is the details of the creative work for your evaluation:\nTitle: {title}\nDescription: {description or 'N/A'}\n\nPlease evaluate the accompanying visual artwork image based on the rubric criteria."
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{image_base64}"
                        }
                    }
                ]
            else:
                user_content = f"Here is the creative content for your evaluation:\n\n{file_content[:15000]}"
            
            response = self.client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_instruction},
                    {"role": "user", "content": user_content}
                ],
                temperature=0.7,
                response_format={"type": "json_object"}
            )
            
            result_json = response.choices[0].message.content
            return json.loads(result_json)
            
        except Exception as e:
            print(f"[OpenAIService] Error calling OpenAI: {e}. Falling back to mock analysis.")
            return self._generate_mock_analysis(title, work_type, creator_type)

    def _generate_mock_analysis(self, title: str, work_type: str, creator_type: str) -> dict:
        """Fallback mock analyzer that produces beautifully structured, constructive reports in English."""
        if creator_type in ("Writer / Poet", "Writer", "Poet"):
            return {
                "originality_score": 86,
                "depth_score": 89,
                "technical_score": 79,
                "consistency_score": 83,
                "emotional_impact_score": 91,
                "cultural_value_score": 81,
                "visibility_potential_score": 76,
                "summary": f"Your creative work titled '{title}' exhibits an outstanding original voice accompanied by immense emotional depth. The literary style has a rhythmic quality that builds a powerful connection with the reader. There is a refined subtext and cultural awareness running through the piece, which enriches the overall narrative.",
                "strengths": [
                    "Strong emotional resonance and evocative delivery",
                    "Authentic authorial voice and sophisticated vocabulary",
                    "Vivid imagery and excellent command of thematic metaphors"
                ],
                "weaknesses": [
                    "Minor rhythm fluctuations in longer sentence structures",
                    "Structural consistency across paragraphs and transitions",
                    "Slight dispersion of focus in secondary thematic elements"
                ],
                "recommendations": [
                    "Compile your selections into a curated bilingual portfolio page to maximize global reach.",
                    "Adapt the strongest 3 lines of your writing into vertical short-form videos (TikTok/Reels) to capture modern audience segments.",
                    "Establish a weekly writing ritual to maintain publishing consistency and momentum.",
                    "Build a minimalist digital portfolio site to centralize and highlight your professional creative identity."
                ]
            }
        elif creator_type in ("Visual Artist", "Artist"):
            return {
                "originality_score": 89,
                "depth_score": 81,
                "technical_score": 85,
                "consistency_score": 83,
                "emotional_impact_score": 90,
                "cultural_value_score": 86,
                "visibility_potential_score": 80,
                "summary": f"Your visual piece titled '{title}' demonstrates an arresting composition and a highly mature sense of color harmony. The dialogue between tones and the layering of textures invite deep contemplation from the viewer. Your signature artistic aesthetic is clearly maturing and showing true professional promise.",
                "strengths": [
                    "Mastery of color palette selection and emotional color dialogue",
                    "Exceptional compositional balance and visual pathways",
                    "Cohesive signature style with strong aesthetic identity"
                ],
                "weaknesses": [
                    "Visual clutter that occasionally obscures the main focal point",
                    "Consistency of canvas finishing across different digital media",
                    "Market positioning for fine-art galleries vs digital listings"
                ],
                "recommendations": [
                    "Offer high-resolution digital prints or signed limited edition physical runs to collectors.",
                    "Share short-form behind-the-scenes (BTS) content explaining your creative process and brush technique.",
                    "Active exhibition on global portfolio networks like Behance and ArtStation to draw international reviews.",
                    "Design a minimalist gallery portfolio site to showcase your visual journey."
                ]
            }
        else: # Content Creator / General
            return {
                "originality_score": 83,
                "depth_score": 76,
                "technical_score": 81,
                "consistency_score": 86,
                "emotional_impact_score": 84,
                "cultural_value_score": 79,
                "visibility_potential_score": 90,
                "summary": f"Your content piece titled '{title}' boasts a highly compelling narrative that builds an immediate bridge with the target audience. The core message is delivered with precision, capturing interest from the very first moments. Your branding voice is both dynamic and modern.",
                "strengths": [
                    "High message clarity and direct, accessible communication style",
                    "Engaging storytelling structure and excellent pacing",
                    "Strong platform suitability matching social audience consumption patterns"
                ],
                "weaknesses": [
                    "Focus retention across longer-form editorial contexts",
                    "Cross-platform brand consistency in visual assets and banners",
                    "Subtlety in primary calls to action which could be more directive"
                ],
                "recommendations": [
                    "Formulate a consistent weekly content calendar to sustain audience momentum.",
                    "Develop a cross-platform strategy repackaging the main insights into audio, visual, and short text formats.",
                    "Establish a unified brand kit (fonts, HSL colors) to solidify your professional creator identity.",
                    "Share high-value micro-insights as interactive graphics on LinkedIn and Pinterest."
                ]
            }

openai_service = OpenAIService()
