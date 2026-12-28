# Guided edition
The on-device HyperFrames project uses GSAP 3.14.2 and seven original 1280 × 720 clips numbered 01.mp4 through 07.mp4 in assets/. Keep each source local. The nine approved mono WAVs are voice-0.wav through voice-8.wav in the same directory, in lines.txt order. These were made with HyperFrames 0.10.80 tts, bm_george at speed 0.96. Use the existing recordings. Ask before generating replacements.

Run python3 compose.py with FFmpeg available. The script measures WAV length, levels the audio, and writes the timed composition and markers. Run HyperFrames check and snapshot --review. Check first and last beats and every change of speaker. After render approval, use HyperFrames render at 24 fps with high quality to guided.mp4. Attach the markers without re-encoding.

    ffmpeg -i guided.mp4 -f ffmetadata -i markers.txt -map 0:v -map 0:a -map_chapters 1 -c copy -movflags +faststart wolf-guided-480.mp4

Use chapters.json frame offsets divided by 24 for the page buttons. Check the nine markers in ffprobe, test all button seeks, and keep the original film accessible.
