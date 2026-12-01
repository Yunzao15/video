import asyncio
import edge_tts
import json
import os
import subprocess

SCRIPT_BEATS = [
    {
        "id": "b0",
        "tts": "Malam itu aku jalan di ruang tamu, lalu injak karpet merah yang bunyinya kopong.",
        "caption": "Malam itu aku jalan di ruang tamu, lalu injak karpet merah yang bunyinya kopong."
    },
    {
        "id": "b1",
        "tts": "Pas kusingkap, ternyata ada pintu rahasia ke bawah tanah.",
        "caption": "Pas kusingkap, ternyata ada pintu rahasia ke bawah tanah."
    },
    {
        "id": "b2",
        "tts": "Dan di bawah sana... ada radio tua yang masih menyala sendiri.",
        "caption": "Dan di bawah sana... ada radio tua yang masih menyala sendiri."
    }
]

async def record_demo():
    full_text = " ".join([b["tts"] for b in SCRIPT_BEATS])
    print("TTS Word Count:", len(full_text.split()))
    communicate = edge_tts.Communicate(full_text, "id-ID-ArdiNeural", rate="-4%", pitch="-3Hz")

    os.makedirs("voice", exist_ok=True)
    mp3_path = "voice/vo-full.mp3"
    wav_path = "voice/vo-full.wav"

    sentences = []
    with open(mp3_path, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "SentenceBoundary":
                sentences.append({
                    "text": chunk["text"],
                    "offset": chunk["offset"] / 10_000_000.0,
                    "duration": chunk["duration"] / 10_000_000.0
                })

    subprocess.run(["ffmpeg", "-y", "-i", mp3_path, "-ar", "24000", "-ac", "1", wav_path], check=True)
    probe = subprocess.run(
        ["ffprobe", "-i", wav_path, "-show_entries", "format=duration", "-v", "quiet", "-of", "csv=p=0"],
        capture_output=True, text=True, check=True
    )
    actual_dur = float(probe.stdout.strip())
    print(f"Generated audio duration: {actual_dur:.2f}s, sentences: {len(sentences)}")

    words_data = {}
    curr = 0
    for beat in SCRIPT_BEATS:
        bid = beat["id"]
        b_words = beat["caption"].split()
        s = sentences[curr] if curr < len(sentences) else sentences[-1]
        curr += 1
        b_start = s["offset"]
        b_end = s["offset"] + s["duration"]
        b_dur = b_end - b_start

        chars = [max(2, len(w.strip(".,?!…"))) for w in b_words]
        total_chars = sum(chars)
        word_list = []
        cursor = b_start
        for j, w in enumerate(b_words):
            w_dur = b_dur * (chars[j] / total_chars)
            w_start = round(cursor, 3)
            w_end = round(cursor + w_dur * 0.94, 3)
            word_list.append({"word": w, "start": w_start, "end": w_end})
            cursor += w_dur

        words_data[bid] = {
            "file": "vo-full.wav",
            "offset": 0.0,
            "duration": round(b_dur, 3),
            "words": word_list,
            "heard": beat["caption"],
            "contiguous": True
        }
        print(f"Beat {bid}: {b_start:.2f}s - {b_end:.2f}s ({len(b_words)} words)")

    with open("voice/words.json", "w", encoding="utf-8") as f:
        json.dump(words_data, f, indent=2, ensure_ascii=False)
    with open("voice/script.json", "w", encoding="utf-8") as f:
        json.dump({"title": "Stickman Demo", "voice": "id-ID-ArdiNeural", "beats": SCRIPT_BEATS}, f, indent=2, ensure_ascii=False)

if __name__ == "__main__":
    asyncio.run(record_demo())
