"""TTS dispatcher — routes to the right provider."""

import os
from providers import fish_audio, elevenlabs, openai_tts, xtts_local


async def synthesize(
    text: str,
    output_path: str,
    provider: str = "fish_audio",
    voice_id: str = None,
    voice_sample_path: str = None,
    language: str = "en",
    **kwargs,
) -> str:
    """Synthesize speech using the selected provider.
    
    Args:
        text: Text to speak
        output_path: Where to save the audio file
        provider: One of fish_audio, elevenlabs, openai_tts, xtts_local
        voice_id: Provider-specific voice/model ID
        voice_sample_path: Path to voice sample for cloning
        language: Target language code
    
    Returns:
        Path to output audio file
    """
    if provider == "fish_audio":
        if voice_id:
            return await fish_audio.synthesize(text, voice_id, output_path)
        elif voice_sample_path:
            return await fish_audio.synthesize_instant_clone(
                text, voice_sample_path, output_path
            )
        else:
            raise ValueError("Fish Audio requires voice_id or voice_sample_path")

    elif provider == "elevenlabs":
        if not voice_id and voice_sample_path:
            voice_id = await elevenlabs.clone_voice(voice_sample_path)
        if not voice_id:
            raise ValueError("ElevenLabs requires voice_id or voice_sample_path")
        return await elevenlabs.synthesize(text, voice_id, output_path, **kwargs)

    elif provider == "openai_tts":
        voice = voice_id or "nova"
        return await openai_tts.synthesize(text, output_path, voice=voice, **kwargs)

    elif provider == "xtts_local":
        return await xtts_local.synthesize(
            text, output_path,
            speaker_wav=voice_sample_path,
            language=language,
        )

    else:
        raise ValueError(f"Unknown TTS provider: {provider}")
