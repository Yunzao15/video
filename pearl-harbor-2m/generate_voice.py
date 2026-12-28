import asyncio
import edge_tts
import json
import os
import re
import subprocess

SCRIPT_BEATS = [
    {
        "id": "b0",
        "tts": "Minggu pagi, tujuh Desember seribu sembilan ratus empat puluh satu. Pangkalan laut Pearl Harbor di Hawaii tampak tenang, puluhan kapal perang Amerika bersandar rapi tanpa curiga.",
        "caption": "Minggu pagi, 7 Desember 1941. Pangkalan laut Pearl Harbor di Hawaii tampak tenang, puluhan kapal perang Amerika bersandar rapi tanpa curiga."
    },
    {
        "id": "b1",
        "tts": "Namun di pos radar puncak bukit, dua prajurit melihat gelombang sinyal raksasa mendekat. Mereka melapor ke markas, tapi komandan mengira itu cuma pesawat Amerika sendiri.",
        "caption": "Namun di pos radar puncak bukit, dua prajurit melihat gelombang sinyal raksasa mendekat. Mereka melapor ke markas, tapi komandan mengira itu cuma pesawat Amerika sendiri."
    },
    {
        "id": "b2",
        "tts": "Padahal di balik awan, tiga ratus lima puluh tiga pesawat tempur Jepang sudah terbang menuju pulau Oahu. Operasi rahasia itu dipimpin langsung oleh Laksamana Yamamoto.",
        "caption": "Padahal di balik awan, 353 pesawat tempur Jepang sudah terbang menuju pulau Oahu. Operasi rahasia itu dipimpin langsung oleh Laksamana Yamamoto."
    },
    {
        "id": "b3",
        "tts": "Tepat pukul tujuh lewat lima puluh lima menit pagi, suara mesin pesawat meraung membelah langit. Sandi Tora, Tora, Tora diteriakkan, tanda serangan mendadak telah dimulai.",
        "caption": "Tepat pukul 07.55 pagi, suara mesin pesawat meraung membelah langit. Sandi Tora! Tora! Tora! diteriakkan, tanda serangan mendadak telah dimulai."
    },
    {
        "id": "b4",
        "tts": "Pesawat pengebom menukik rendah di atas pelabuhan. Torpedo dilepaskan ke dalam air, meluncur cepat menghantam lambung kapal perang USS Oklahoma hingga miring dan tenggelam.",
        "caption": "Pesawat pengebom menukik rendah di atas pelabuhan. Torpedo dilepaskan ke dalam air, meluncur cepat menghantam lambung kapal perang USS Oklahoma hingga miring dan tenggelam."
    },
    {
        "id": "b5",
        "tts": "Tak lama kemudian, sebuah bom penembus baja jatuh tepat mengenai gudang amunisi USS Arizona. Ledakan dahsyat mengguncang pelabuhan, menewaskan lebih dari seribu seratus pelaut seketika.",
        "caption": "Tak lama kemudian, sebuah bom penembus baja jatuh tepat mengenai gudang amunisi USS Arizona. Ledakan dahsyat mengguncang pelabuhan, menewaskan lebih dari 1.100 pelaut seketika."
    },
    {
        "id": "b6",
        "tts": "Di lapangan udara, pesawat tempur Amerika yang diparkir berjejer rapat ikut dihujani peluru. Para pilot berlarian panik menuju hanggar, mencoba menyelamatkan pesawat yang masih utuh.",
        "caption": "Di lapangan udara, pesawat tempur Amerika yang diparkir berjejer rapat ikut dihujani peluru. Para pilot berlarian panik menuju hanggar, mencoba menyelamatkan pesawat yang masih utuh."
    },
    {
        "id": "b7",
        "tts": "Beberapa pilot nekat lepas landas di tengah kepulan asap hitam. Pertempuran sengit terjadi di udara, sementara meriam kapal terus menembak balik dari bawah.",
        "caption": "Beberapa pilot nekat lepas landas di tengah kepulan asap hitam. Pertempuran sengit terjadi di udara, sementara meriam kapal terus menembak balik dari bawah."
    },
    {
        "id": "b8",
        "tts": "Serangan itu berlangsung hampir dua jam. Sembilan belas kapal rusak atau hancur, ratusan pesawat musnah, dan lebih dari dua ribu empat ratus warga Amerika gugur.",
        "caption": "Serangan itu berlangsung hampir dua jam. 19 kapal rusak atau hancur, ratusan pesawat musnah, dan lebih dari 2.400 warga Amerika gugur."
    },
    {
        "id": "b9",
        "tts": "Keesokan harinya, Presiden Roosevelt berpidato di depan kongres dan menyebut hari itu sebagai tanggal yang akan dikenang dalam kehinaan. Amerika pun resmi terjun ke Perang Dunia Kedua.",
        "caption": "Keesokan harinya, Presiden Roosevelt berpidato dan menyebut hari itu sebagai tanggal yang akan dikenang dalam kehinaan. Amerika pun resmi terjun ke Perang Dunia Kedua."
    }
]

def clean_tokens(s):
    return [t for t in re.sub(r"[^a-zA-Z0-9\s]", " ", s).lower().split() if t]

async def record_pearl():
    full_text = " ".join([b["tts"] for b in SCRIPT_BEATS])
    print("TTS Word Count:", len(full_text.split()), flush=True)
    communicate = edge_tts.Communicate(full_text, "id-ID-ArdiNeural", rate="-4%", pitch="-2Hz", boundary="WordBoundary")

    os.makedirs("voice", exist_ok=True)
    mp3_path = "voice/vo-full.mp3"
    wav_path = "voice/vo-full.wav"

    raw_words = []
    with open(mp3_path, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start = chunk["offset"] / 10_000_000.0
                dur = chunk["duration"] / 10_000_000.0
                raw_words.append({
                    "word": chunk["text"],
                    "start": round(start, 3),
                    "end": round(start + dur, 3)
                })
                if len(raw_words) % 40 == 0:
                    print(f"  [{len(raw_words)}] {start:.2f}s: {chunk['text']}", flush=True)

    subprocess.run(["ffmpeg", "-y", "-i", mp3_path, "-ar", "24000", "-ac", "1", wav_path], check=True)
    probe = subprocess.run(
        ["ffprobe", "-i", wav_path, "-show_entries", "format=duration", "-v", "quiet", "-of", "csv=p=0"],
        capture_output=True, text=True, check=True
    )
    actual_dur = float(probe.stdout.strip())
    print(f"Generated audio duration: {actual_dur:.2f}s, exact WordBoundary tokens: {len(raw_words)}", flush=True)

    # Slice exact WordBoundary tokens cleanly per beat
    words_data = {}
    idx = 0
    for beat in SCRIPT_BEATS:
        bid = beat["id"]
        expected = clean_tokens(beat["tts"])
        beat_words = []
        # Advance idx matching expected token count for this beat
        for exp in expected:
            if idx >= len(raw_words):
                break
            # Look ahead up to 2 tokens in case Edge TTS split or merged punctuation/hyphen
            matched_idx = None
            for look in range(idx, min(len(raw_words), idx + 3)):
                tok = re.sub(r"[^a-zA-Z0-9]", "", raw_words[look]["word"].lower())
                if tok == exp or tok.startswith(exp[:3]) or exp.startswith(tok[:3]):
                    matched_idx = look
                    break
            if matched_idx is not None:
                while idx <= matched_idx:
                    beat_words.append(raw_words[idx])
                    idx += 1
            else:
                beat_words.append(raw_words[idx])
                idx += 1

        b_start = beat_words[0]["start"]
        b_end = beat_words[-1]["end"]
        words_data[bid] = {
            "file": "vo-full.wav",
            "offset": 0.0,
            "duration": round(b_end - b_start, 3),
            "words": beat_words,
            "heard": beat["caption"],
            "contiguous": True
        }
        print(f"Beat {bid}: {b_start:.2f}s - {b_end:.2f}s ({len(beat_words)} exact TTS words)")

    with open("voice/words.json", "w", encoding="utf-8") as f:
        json.dump(words_data, f, indent=2, ensure_ascii=False)
    with open("voice/script.json", "w", encoding="utf-8") as f:
        json.dump({"title": "Pearl Harbor 1941", "voice": "id-ID-ArdiNeural", "beats": SCRIPT_BEATS}, f, indent=2, ensure_ascii=False)

if __name__ == "__main__":
    asyncio.run(record_pearl())
