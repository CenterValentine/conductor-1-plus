'use client';

import { useEffect, useRef, useState } from 'react';

export default function SpeechPanel() {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechText, setSpeechText] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    chunksRef.current = [];

    recorder.ondataavailable = event => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };

    recorder.onstop = async () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      const form = new FormData();
      form.append('audio', blob, 'recording.webm');

      const response = await fetch('/api/studio/transcribe', {
        method: 'POST',
        body: form,
      });

      if (response.ok) {
        const data = await response.json();
        setTranscript(data.text ?? '');
      }
    };

    recorder.start();
    mediaRecorderRef.current = recorder;
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const generateSpeech = async () => {
    const response = await fetch('/api/studio/speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: speechText }),
    });
    if (!response.ok) return;
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    setAudioUrl(url);
  };

  const handleFile = async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const response = await fetch('/api/studio/files', {
      method: 'POST',
      body: form,
    });
    if (!response.ok) return;
    const data = await response.json();
    setSpeechText(data.text ?? '');
  };

  return (
    <div className="panel flex flex-col gap-6">
      <div>
        <div className="panel-title">Speech Studio</div>
        <div className="text-sm text-[color:var(--ink-muted)]">
          Record audio, transcribe it, and generate speech from text.
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button className="button" type="button" onClick={startRecording} disabled={recording}>
          Start recording
        </button>
        <button className="button button-secondary" type="button" onClick={stopRecording} disabled={!recording}>
          Stop recording
        </button>
      </div>

      <div>
        <div className="text-sm font-semibold">Transcript</div>
        <textarea
          className="input mt-2 min-h-[120px]"
          value={transcript}
          onChange={event => setTranscript(event.target.value)}
        />
      </div>

      <div>
        <div className="text-sm font-semibold">Document to Speech</div>
        <input
          className="mt-2 text-sm"
          type="file"
          onChange={event => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
        <textarea
          className="input mt-2 min-h-[120px]"
          placeholder="Paste or edit text to synthesize..."
          value={speechText}
          onChange={event => setSpeechText(event.target.value)}
        />
        <button className="button mt-2" type="button" onClick={generateSpeech}>
          Generate speech
        </button>
      </div>

      {audioUrl && (
        <audio controls src={audioUrl} className="mt-2 w-full" />
      )}
    </div>
  );
}
