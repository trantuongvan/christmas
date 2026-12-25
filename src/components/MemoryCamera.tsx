import { useEffect, useRef, useState } from 'react';
import { MemoryEntry } from '../types/christmas';
import { useLocalDate } from './useLocalDate';

interface Props {
  memory: MemoryEntry;
  onSave: (entry: MemoryEntry) => void;
}

export function MemoryCamera({ memory, onSave }: Props) {
  const { label } = useLocalDate();
  const video = useRef<HTMLVideoElement>(null);
  const [mode, setMode] = useState<'idle' | 'camera' | 'fallback'>('idle');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode !== 'camera') return;
    const preview = video.current!;
    let closed = false;
    let stream: MediaStream | undefined;
    const stop = () => stream?.getTracks().forEach(track => track.stop());
    async function open() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1440 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (closed) return stop();
        preview.srcObject = stream;
        await preview.play();
      } catch {
        if (!closed) setMode('fallback');
      }
    }
    open();
    return () => {
      closed = true;
      stop();
      preview.srcObject = null;
    };
  }, [mode]);

  function save(source: HTMLVideoElement | HTMLImageElement) {
    const width = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
    const height = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
    if (!width || !height) return;
    const scale = Math.min(1, 1280 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return setError('Không lưu được ảnh. Thử lại nhé.');
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    onSave({ ...memory, imageSrc: canvas.toDataURL('image/jpeg', 0.86), dateLabel: label, isUserAdded: true });
    setMode('idle');
    setError('');
  }

  async function importPhoto(file: File) {
    const image = new Image();
    image.src = URL.createObjectURL(file);
    try {
      await image.decode();
      save(image);
    } catch {
      setError('Không đọc được ảnh. Chọn ảnh khác nhé.');
    } finally {
      URL.revokeObjectURL(image.src);
    }
  }

  const start = () => {
    setReady(false);
    setError('');
    setMode('camera');
  };

  return (
    <div className="flex flex-col items-center gap-3 py-2 text-center text-[#FAF3E6]">
      {mode === 'idle' ? (
        memory.imageSrc ? (
          <>
            <figure className="rounded-xl bg-[#FAF3E6] p-2 shadow-xl">
              <img src={memory.imageSrc} alt="Kỷ niệm Noel 2026" className="max-h-[46dvh] max-w-full rounded-md object-contain" />
              <figcaption className="mt-2 font-script text-xl text-[#4A1722]">Noel 2026 ♥</figcaption>
            </figure>
            <span className="text-xs text-[#94DFC7]">{memory.dateLabel}</span>
            <button type="button" className="min-h-11 px-5 text-sm text-[#F4D08A]" onClick={start}>Chụp lại</button>
          </>
        ) : (
          <button type="button" onClick={start}
            className="flex aspect-[3/4] w-[min(100%,34dvh,300px)] flex-col items-center justify-center gap-5 rounded-xl border-2 border-dashed border-[#F4D08A]/60 bg-white/5 px-5 text-[#F4D08A] hover:bg-white/10">
            <svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span className="text-base font-semibold">Chạm để lưu giữ kỷ niệm</span>
          </button>
        )
      ) : (
        <>
          {mode === 'camera' ? (
            <>
              <video ref={video} muted playsInline autoPlay onPlaying={() => setReady(true)}
                className="max-h-[46dvh] w-full rounded-xl object-contain -scale-x-100" />
              <button type="button" disabled={!ready} onClick={() => video.current && save(video.current)}
                className="btn-gold-primary min-h-12 rounded-full px-8 font-semibold disabled:opacity-60">
                {ready ? 'Chụp ảnh' : 'Đang mở camera…'}
              </button>
            </>
          ) : (
            <>
              <p className="text-sm">Không mở được camera. Bạn có thể cấp quyền camera hoặc chọn ảnh từ thiết bị.</p>
              <label className="btn-gold-primary relative cursor-pointer rounded-full px-6 py-3 font-semibold">
                Chụp hoặc chọn ảnh
                <input type="file" accept="image/*" capture="user" className="absolute inset-0 w-full cursor-pointer opacity-0"
                  onChange={e => { const file = e.target.files?.[0]; if (file) void importPhoto(file); }} />
              </label>
            </>
          )}
          <button type="button" className="min-h-10 px-5 text-sm" onClick={() => { setMode('idle'); setError(''); }}>Hủy</button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
