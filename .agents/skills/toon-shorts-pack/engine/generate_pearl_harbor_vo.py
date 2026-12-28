import asyncio
import json
import os
import edge_tts

BEATS = [
    "Minggu pagi, 7 Desember 1941. Pearl Harbor tampak tenang, puluhan kapal perang Amerika bersandar tanpa curiga.",
    "Di pos radar bukit, dua prajurit melihat sinyal raksasa mendekat. Tapi markas mengira itu pesawat sendiri.",
    "Tiba-tiba ratusan pesawat Jepang menukik! Bom menghantam USS Arizona, dan ledakan dahsyat mengguncang seluruh pelabuhan.",
    "Keesokan harinya Presiden Roosevelt berpidato. Amerika pun resmi terjun ke Perang Dunia Kedua."
]

async def main():
    full_text = " ".join(BEATS)
    out_dir = os.path.join(os.path.dirname(__file__), "public")
    os.makedirs(out_dir, exist_ok=True)
    mp3_path = os.path.join(out_dir, "pearl-harbor-vo.mp3")
    words_path = os.path.join(out_dir, "pearl-harbor-words.json")

    comm = edge_tts.Communicate(
        full_text,
        "id-ID-ArdiNeural",
        rate="-2%",
        pitch="-2Hz",
        boundary="WordBoundary",
    )

    words = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = round(chunk["offset"] / 10_000_000.0, 3)
                end = round((chunk["offset"] + chunk["duration"]) / 10_000_000.0, 3)
                words.append({"word": chunk["text"], "start": start, "end": end})

    duration = round(words[-1]["end"] + 0.8, 2) if words else 25.0
    payload = {"duration": duration, "words": words}
    with open(words_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)

    print(f"Generated {mp3_path}")
    print(f"Generated {words_path}: {len(words)} words, total duration ~{duration}s")

if __name__ == "__main__":
    asyncio.run(main())
