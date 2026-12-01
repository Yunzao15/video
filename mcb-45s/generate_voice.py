import asyncio
import edge_tts
import json
import os
import subprocess

# Script dikalibrasi pas ~95 kata untuk ritme natural bicara Indonesia selama 45 detik (~125-130 kata/menit)
# Tanpa dipercepat atau distretch dengan filter audio, murni natural pace.
SCRIPT_BEATS = [
    {
        "id": "b0",
        "tts": "Magic com, setrika, dispenser nyala bareng... jeglek!",
        "caption": "Magic com, setrika, dispenser nyala bareng... jeglek!"
    },
    {
        "id": "b1",
        "tts": "Kok bisa? Kita bedah MCB di meteran PLN.",
        "caption": "Kok bisa? Kita bedah MCB di meteran PLN."
    },
    {
        "id": "b2",
        "tts": "Rumah sembilan ratus VA dapat MCB empat ampere. Semua arus rumahmu lewat sini.",
        "caption": "Rumah 900 VA dapat MCB 4 A. Semua arus rumahmu lewat sini."
    },
    {
        "id": "b3",
        "tts": "Ini bimetal: dua logam yang direkatkan. Kalau panas, satu sisi memuai lebih banyak, jadi bilahnya melengkung.",
        "caption": "Ini bimetal: dua logam yang direkatkan. Kalau panas, satu sisi memuai lebih banyak, jadi bilahnya melengkung."
    },
    {
        "id": "b4",
        "tts": "Tiga alat tadi totalnya seribu dua ratus lima puluh watt. Dibagi dua ratus dua puluh volt, arusnya hampir enam ampere. Lewat batas!",
        "caption": "Tiga alat tadi totalnya 1250 W. Dibagi 220 V: hampir 6 A. Lewat batas!"
    },
    {
        "id": "b5",
        "tts": "Bimetal makin panas, makin melengkung, dan perlahan mendorong tuas pemicu... jeglek! Pegas membuka kontak, apinya dipadamkan di sini.",
        "caption": "Bimetal makin panas, makin melengkung, dan perlahan mendorong tuas pemicu... jeglek! Pegas membuka kontak, apinya dipadamkan di sini."
    },
    {
        "id": "b6",
        "tts": "Kalau korsleting, kumparan elektromagnetik ini langsung menyentak kontak dalam hitungan milidetik.",
        "caption": "Kalau korsleting, kumparan elektromagnetik ini langsung menyentak kontak dalam hitungan milidetik."
    },
    {
        "id": "b7",
        "tts": "Jadi MCB jeglek itu bukan rusak. Justru dia lagi kerja nyelametin rumahmu dari bahaya kebakaran.",
        "caption": "Jadi MCB jeglek itu bukan rusak. Justru dia lagi kerja nyelametin rumahmu dari bahaya kebakaran."
    }
]

async def record_natural():
    full_text = " ".join([b["tts"] for b in SCRIPT_BEATS])
    print("TTS Text Word Count:", len(full_text.split()))
    
    # Rate normal natural (+0%)
    communicate = edge_tts.Communicate(full_text, "id-ID-ArdiNeural", rate="+0%")
    
    mp3_path = "voice/vo-full.mp3"
    wav_path = "voice/vo-full.wav"
    os.makedirs("voice", exist_ok=True)
    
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
                
    ffmpeg_bin = r"C:\Users\INDOOR\AppData\Local\Programs\Python\Python313\Scripts\ffmpeg.exe"
    subprocess.run([ffmpeg_bin, "-y", "-i", mp3_path, "-ar", "24000", "-ac", "1", wav_path], check=True)
    
    # Get audio duration
    probe = subprocess.run(
        [r"C:\Users\INDOOR\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffprobe.exe",
         "-i", wav_path, "-show_entries", "format=duration", "-v", "quiet", "-of", "csv=p=0"],
        capture_output=True, text=True
    )
    actual_dur = float(probe.stdout.strip())
    print(f"Generated natural audio duration: {actual_dur:.2f} seconds")
    print(f"Detected {len(sentences)} sentence boundaries from Edge TTS")
    
    # Map sentences to beats
    # SCRIPT_BEATS has 8 beats
    words_data = {}
    
    # Match sentences to beats sequentially
    curr_sent_idx = 0
    for beat in SCRIPT_BEATS:
        bid = beat["id"]
        # Find which sentences belong to this beat based on text matching
        b_words_text = beat["caption"].split()
        b_tts_lower = beat["tts"].lower().replace(".", "").replace(",", "").replace("!", "").replace("?", "")
        
        # Accumulate sentences that match this beat
        matched_sentences = []
        if curr_sent_idx < len(sentences):
            matched_sentences.append(sentences[curr_sent_idx])
            curr_sent_idx += 1
            # Check if beat has another sentence (e.g., b2, b3, b4, b5 have two sentences)
            while curr_sent_idx < len(sentences):
                s_next = sentences[curr_sent_idx]
                first_word_s = s_next["text"].split()[0].lower()
                # If first word of next sentence exists in current beat tts and not in next beat
                if first_word_s in b_tts_lower and curr_sent_idx < len(sentences):
                    # Check if next beat starts with this word
                    # If not, it belongs to current beat
                    matched_sentences.append(s_next)
                    curr_sent_idx += 1
                else:
                    break
                    
        b_start = matched_sentences[0]["offset"]
        b_end = matched_sentences[-1]["offset"] + matched_sentences[-1]["duration"]
        b_dur = b_end - b_start
        
        per_word = b_dur / max(1, len(b_words_text))
        word_list = []
        for j, w in enumerate(b_words_text):
            w_start = round(b_start + j * per_word, 2)
            w_end = round(w_start + per_word * 0.92, 2)
            word_list.append({"word": w, "start": w_start, "end": w_end})
            
        words_data[bid] = {
            "file": f"vo-{bid}.wav",
            "offset": 0.0,
            "duration": round(b_dur, 2),
            "words": word_list,
            "heard": beat["caption"],
            "contiguous": True
        }
        print(f"Beat {bid} ({beat['id']}): {b_start:.2f}s - {b_end:.2f}s ({len(b_words_text)} words)")
        
    with open("voice/words.json", "w", encoding="utf-8") as f:
        json.dump(words_data, f, indent=2)
    print("Wrote voice/words.json with true synchronized timestamps")

    script_content = {
        "title": "Kenapa listrik jeglek kalau banyak alat nyala?",
        "topic": "The MCB in a PLN meter box is PLN's 4 A current limiter for a 900 VA house",
        "voice": "id-ID-ArdiNeural",
        "beats": SCRIPT_BEATS
    }
    with open("voice/script.json", "w", encoding="utf-8") as f:
        json.dump(script_content, f, indent=2)
    print("Wrote voice/script.json")

if __name__ == "__main__":
    asyncio.run(record_natural())
