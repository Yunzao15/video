import asyncio
import edge_tts
import json
import os
import subprocess

# Script misteri "Pintu di Bawah Karpet" — durasi target ~90 detik dengan ritme storytelling tenang & tegang.
SCRIPT_BEATS = [
    {
        "id": "b0",
        "tts": "Baru tiga hari pindah ke rumah tua ini, aku sadar ada satu hal yang janggal di ruang tamu.",
        "caption": "Baru tiga hari pindah ke rumah tua ini, aku sadar ada satu hal yang janggal di ruang tamu."
    },
    {
        "id": "b1",
        "tts": "Setiap kali menginjak karpet merah di tengah ruangan, lantai kayunya selalu berbunyi kopong.",
        "caption": "Setiap kali menginjak karpet merah di tengah ruangan, lantai kayunya selalu berbunyi kopong."
    },
    {
        "id": "b2",
        "tts": "Saat karpetnya kusingkap, ternyata ada pintu jebakan tua dengan gembok berkarat yang entah kenapa sudah terbuka.",
        "caption": "Saat karpetnya kusingkap, ternyata ada pintu jebakan tua dengan gembok berkarat yang entah kenapa sudah terbuka."
    },
    {
        "id": "b3",
        "tts": "Kubuka pintunya pelan, lalu kuturuni tangga besi berkarat menuju sebuah bunker beton yang sempit di bawah tanah.",
        "caption": "Kubuka pintunya pelan, lalu kuturuni tangga besi berkarat menuju sebuah bunker beton yang sempit di bawah tanah."
    },
    {
        "id": "b4",
        "tts": "Anehnya, bohlam kuning di atas kepala langsung berkedip menyala. Padahal meteran listrik rumah ini belum pernah kunyalakan sejak awal.",
        "caption": "Anehnya, bohlam kuning di atas kepala langsung berkedip menyala. Padahal meteran listrik rumah ini belum pernah kunyalakan sejak awal."
    },
    {
        "id": "b5",
        "tts": "Di dinding beton dekat tangga, ada bekas cakaran panjang, lengkap dengan denah rumah dan foto polaroid penghuni sebelumnya.",
        "caption": "Di dinding beton dekat tangga, ada bekas cakaran panjang, lengkap dengan denah rumah dan foto polaroid penghuni sebelumnya."
    },
    {
        "id": "b6",
        "tts": "Di pojok ruangan, kotak sekering masih berdengung aktif. Menyalurkan listrik ke sebuah meja kayu usang di seberangnya.",
        "caption": "Di pojok ruangan, kotak sekering masih berdengung aktif. Menyalurkan listrik ke sebuah meja kayu usang di seberangnya."
    },
    {
        "id": "b7",
        "tts": "Di atas meja, radio tua berdesis pelan dengan layar frekuensi hijau yang terus bergerak mencari sinyal.",
        "caption": "Di atas meja, radio tua berdesis pelan dengan layar frekuensi hijau yang terus bergerak mencari sinyal."
    },
    {
        "id": "b8",
        "tts": "Di sebelahnya, pemutar kaset masih berputar. Saat kudekatkan telinga, isinya rekaman suara langkah kaki yang persis sama seperti langkahku barusan.",
        "caption": "Di sebelahnya, pemutar kaset masih berputar. Saat kudekatkan telinga, isinya rekaman suara langkah kaki yang persis sama seperti langkahku barusan."
    },
    {
        "id": "b9",
        "tts": "Lebih bikin merinding lagi, pintu brankas besi di sudut sudah sedikit terbuka. Dan di meja itu ada segelas kopi yang uapnya masih mengepul.",
        "caption": "Lebih bikin merinding lagi, pintu brankas besi di sudut sudah sedikit terbuka. Dan di meja itu ada segelas kopi yang uapnya masih mengepul."
    },
    {
        "id": "b10",
        "tts": "Di samping gelasnya tergeletak secarik kertas catatan bertuliskan tanggal hari ini. Padahal pintu atas tadi terkunci rapat dari luar.",
        "caption": "Di samping gelasnya tergeletak secarik kertas catatan bertuliskan tanggal hari ini. Padahal pintu atas tadi terkunci rapat dari luar."
    },
    {
        "id": "b11",
        "tts": "Baru saja aku berbalik hendak naik, pintu di atasku tiba-tiba terbanting menutup sendiri. Lampu bunker langsung padam, dan dari atas terdengar langkah kaki... penghuninya baru saja pulang.",
        "caption": "Baru saja aku berbalik hendak naik, pintu di atasku tiba-tiba terbanting menutup sendiri. Lampu bunker langsung padam, dan dari atas terdengar langkah kaki... penghuninya baru saja pulang."
    }
]

async def record_mystery():
    full_text = " ".join([b["tts"] for b in SCRIPT_BEATS])
    print("TTS Word Count:", len(full_text.split()))

    # Sedikit lebih pelan (-6%) untuk atmosfer storytelling misteri yang tenang & bikin merinding
    communicate = edge_tts.Communicate(full_text, "id-ID-ArdiNeural", rate="-6%", pitch="-4Hz")

    os.makedirs("voice", exist_ok=True)
    mp3_path = "voice/vo-full.mp3"
    wav_path = "voice/vo-full.wav"

    sentences = []
    with open(mp3_path, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "SentenceBoundary":
                print(f"  [{len(sentences)+1}] {chunk['offset']/10_000_000:.1f}s: {chunk['text'][:40]}", flush=True)
                sentences.append({
                    "text": chunk["text"],
                    "offset": chunk["offset"] / 10_000_000.0,
                    "duration": chunk["duration"] / 10_000_000.0
                })

    ffmpeg_bin = "ffmpeg"
    subprocess.run([ffmpeg_bin, "-y", "-i", mp3_path, "-ar", "24000", "-ac", "1", wav_path], check=True)

    probe = subprocess.run(
        ["ffprobe", "-i", wav_path, "-show_entries", "format=duration", "-v", "quiet", "-of", "csv=p=0"],
        capture_output=True, text=True, check=True
    )
    actual_dur = float(probe.stdout.strip())
    print(f"Generated audio duration: {actual_dur:.2f} seconds")
    print(f"Detected {len(sentences)} sentence boundaries")

    # Map sentences cleanly to beats
    words_data = {}
    curr = 0
    for beat in SCRIPT_BEATS:
        bid = beat["id"]
        b_words = beat["caption"].split()
        # Count sentence terminators in this beat's tts
        # Note: '...' splits or stays one sentence in edge_tts, so let's match by cumulative word count!
        matched = []
        target_words = len(beat["tts"].split())
        acc_words = 0
        while curr < len(sentences):
            s = sentences[curr]
            s_wc = len(s["text"].split())
            if not matched or acc_words + s_wc <= target_words + 2:
                matched.append(s)
                acc_words += s_wc
                curr += 1
                if acc_words >= target_words - 1:
                    break
            else:
                break

        b_start = matched[0]["offset"]
        b_end = matched[-1]["offset"] + matched[-1]["duration"]
        b_dur = b_end - b_start

        # Distribute word timestamps proportionally by character length for tighter sync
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
        print(f"Beat {bid}: {b_start:.2f}s - {b_end:.2f}s ({len(b_words)} words) | matched: {' / '.join(m['text'][:28] for m in matched)}")

    with open("voice/words.json", "w", encoding="utf-8") as f:
        json.dump(words_data, f, indent=2, ensure_ascii=False)

    script_content = {
        "title": "Pintu Rahasia di Bawah Karpet",
        "topic": "Mystery of a secret 1984 underground bunker discovered beneath a living room rug",
        "voice": "id-ID-ArdiNeural",
        "beats": SCRIPT_BEATS
    }
    with open("voice/script.json", "w", encoding="utf-8") as f:
        json.dump(script_content, f, indent=2, ensure_ascii=False)
    print("Wrote voice/words.json and voice/script.json")

if __name__ == "__main__":
    asyncio.run(record_mystery())
