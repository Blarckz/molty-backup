"""Translation using OpenAI GPT or DeepL."""

import os

import httpx

LANGUAGE_NAMES = {
    "en": "English",
    "fr": "French",
    "de": "German",
    "es": "Spanish",
    "it": "Italian",
    "pt": "Portuguese",
    "nl": "Dutch",
    "pl": "Polish",
    "sv": "Swedish",
    "tr": "Turkish",
    "ar": "Arabic",
    "hi": "Hindi",
    "ja": "Japanese",
    "ko": "Korean",
    "zh": "Chinese",
    "ru": "Russian",
    "cs": "Czech",
    "ro": "Romanian",
    "hr": "Croatian",
}


async def translate_openai(
    text: str,
    target_language: str,
    source_language: str = None,
    context: str = "social media video narration",
) -> str:
    """Translate using OpenAI GPT-4o-mini."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY not set")

    target_name = LANGUAGE_NAMES.get(target_language, target_language)
    source_name = LANGUAGE_NAMES.get(source_language, "the original language") if source_language else "the detected language"

    system_prompt = f"""You are a professional translator for {context}. 
Translate the following text from {source_name} to {target_name}.
Rules:
- Keep the tone casual and natural for social media
- Preserve any emotional emphasis
- Keep it roughly the same length (important for lip sync timing)
- Do NOT add explanations, just output the translation
- Preserve line breaks if present"""

    async with httpx.AsyncClient(timeout=60) as client:
        resp = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": "gpt-4o-mini",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": text},
                ],
                "temperature": 0.3,
            },
        )
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"].strip()


async def translate_deepl(
    text: str,
    target_language: str,
    source_language: str = None,
) -> str:
    """Translate using DeepL API."""
    api_key = os.getenv("DEEPL_API_KEY")
    if not api_key:
        raise ValueError("DEEPL_API_KEY not set")

    # DeepL uses uppercase lang codes, some have variants
    deepl_target = target_language.upper()
    if deepl_target == "EN":
        deepl_target = "EN-US"
    if deepl_target == "PT":
        deepl_target = "PT-BR"

    async with httpx.AsyncClient(timeout=60) as client:
        data = {
            "text": [text],
            "target_lang": deepl_target,
        }
        if source_language:
            data["source_lang"] = source_language.upper()

        resp = await client.post(
            "https://api-free.deepl.com/v2/translate",
            headers={"Authorization": f"DeepL-Auth-Key {api_key}"},
            json=data,
        )
        resp.raise_for_status()
        return resp.json()["translations"][0]["text"]


async def translate(
    text: str,
    target_language: str,
    source_language: str = None,
    method: str = "openai",
) -> str:
    """Translate text. Returns translated string."""
    if method == "openai":
        return await translate_openai(text, target_language, source_language)
    elif method == "deepl":
        return await translate_deepl(text, target_language, source_language)
    else:
        raise ValueError(f"Unknown translation method: {method}")
