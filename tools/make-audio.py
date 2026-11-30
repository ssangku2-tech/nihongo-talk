"""audio-list.json 의 글을 음성 파일(audio/<이름>.mp3)로 만듦. 이미 있는 파일은 건너뜀.
일본어: ja-JP-NanamiNeural, 한국어: ko-KR-SunHiNeural (edge-tts)
그리고 쉬는 시간용 무음 파일(audio/sil-<ms>.wav)과 audio/index.json 을 만듦.
사용: node tools/list-audio.js && python tools/make-audio.py
"""
import asyncio, json, os, sys, wave
import edge_tts

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'audio')
VOICE = {'ja': 'ja-JP-NanamiNeural', 'ko': 'ko-KR-SunHiNeural'}
os.makedirs(OUT, exist_ok=True)
items = json.load(open(os.path.join(ROOT, 'tools', 'audio-list.json'), encoding='utf-8'))

async def one(it, sem, stat):
    fn = os.path.join(OUT, it['k'] + '.mp3')
    if os.path.exists(fn) and os.path.getsize(fn) > 500:
        return
    async with sem:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(it['t'], VOICE[it['l']]).save(fn + '.part')
                os.replace(fn + '.part', fn)
                stat['made'] += 1
                return
            except Exception as e:
                await asyncio.sleep(1.5 * (attempt + 1))
        stat['fail'].append(it)

async def main():
    sem = asyncio.Semaphore(6)
    stat = {'made': 0, 'fail': []}
    await asyncio.gather(*(one(it, sem, stat) for it in items))
    print('made', stat['made'], 'failed', len(stat['fail']))
    for f in stat['fail'][:10]:
        print('  fail', f)

asyncio.run(main())

# 무음 (8kHz 모노)
for ms in (350, 600, 500, 1000, 2000, 3000):
    fn = os.path.join(OUT, f'sil-{ms}.wav')
    with wave.open(fn, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000)
        w.writeframes(b'\x00\x00' * int(8000 * ms / 1000))

have = sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.mp3'))
json.dump(have, open(os.path.join(OUT, 'index.json'), 'w'))
print('index', len(have))
