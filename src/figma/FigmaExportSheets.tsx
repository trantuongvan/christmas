import React from 'react';
import { DEFAULT_MEMORIES, resolveFixedGift } from '../config/christmasConfig';
import { Act01OutsideDoor } from '../components/screens/Act01OutsideDoor';
import { Act02GatekeeperQuiz } from '../components/screens/Act02GatekeeperQuiz';
import { Act03WaxLetter } from '../components/screens/Act03WaxLetter';
import { Act04StreakTree } from '../components/screens/Act04StreakTree';
import { Act05GiftRoulette } from '../components/screens/Act05GiftRoulette';
import { Act06UnboxClimax } from '../components/screens/Act06UnboxClimax';
import { Act07GrandReveal } from '../components/screens/Act07GrandReveal';

interface FigmaExportSheetsProps {
  mode: 'desktop' | 'mobile' | 'v2-update';
}

export const FigmaExportSheets: React.FC<FigmaExportSheetsProps> = ({ mode }) => {
  const fixedGift = resolveFixedGift();
  const noop = () => {};

  // Single combined update sheet containing BOTH 6 updated Desktop frames (1440x900)
  // and 6 updated Mobile frames (390x844) so we push everything in 1 Figma capture call!
  if (mode === 'v2-update') {
    const dClass = 'w-[1440px] h-[900px] overflow-hidden shrink-0 relative';
    const mClass =
      'w-[390px] h-[844px] overflow-hidden shrink-0 relative rounded-[44px] border border-[#2C3140]';

    return (
      <main
        id="figma-sheet-root"
        className="w-[1440px] flex flex-col gap-[60px] bg-[#07080D]"
      >
        {/* 6 Updated Desktop Screens */}
        <section className={dClass} aria-label="02C - Mở Toang Cửa">
          <Act02GatekeeperQuiz staticMode initialQuizMode="door-open" />
        </section>

        <section className={dClass} aria-label="03 - Phong Thư Niêm Phong">
          <Act03WaxLetter staticMode initialLetterStage="sealed" />
        </section>

        <section className={dClass} aria-label="03B - Thư Mở & Gấp Máy Bay">
          <Act03WaxLetter staticMode initialLetterStage="opened" />
        </section>

        <section className={dClass} aria-label="04 - Cây Thông Pha Lê">
          <Act04StreakTree
            staticMode
            memories={DEFAULT_MEMORIES}
            onSaveMemory={noop}
            initialTreeStage="ready"
          />
        </section>

        <section className={dClass} aria-label="04B - Kỷ Niệm Năm 2025">
          <Act04StreakTree
            staticMode
            memories={DEFAULT_MEMORIES}
            onSaveMemory={noop}
            initialOpenMemoryYear={2025}
          />
        </section>

        <section className={dClass} aria-label="04C - Santa Chibi Đặt Quà">
          <Act04StreakTree
            staticMode
            memories={DEFAULT_MEMORIES}
            onSaveMemory={noop}
            initialTreeStage="santa-delivered"
          />
        </section>

        {/* Row 1 of 3 Mobile Screens */}
        <div className="w-[1440px] flex items-start gap-[60px]">
          <section className={mClass} aria-label="Mobile 02C - Mở Toang Cửa">
            <Act02GatekeeperQuiz
              isMobile
              staticMode
              showDeviceChrome
              initialQuizMode="door-open"
            />
          </section>

          <section className={mClass} aria-label="Mobile 03 - Phong Thư Niêm Phong">
            <Act03WaxLetter
              isMobile
              staticMode
              showDeviceChrome
              initialLetterStage="sealed"
            />
          </section>

          <section className={mClass} aria-label="Mobile 03B - Thư Mở & Gấp Máy Bay">
            <Act03WaxLetter
              isMobile
              staticMode
              showDeviceChrome
              initialLetterStage="opened"
            />
          </section>
        </div>

        {/* Row 2 of 3 Mobile Screens */}
        <div className="w-[1440px] flex items-start gap-[60px]">
          <section className={mClass} aria-label="Mobile 04 - Cây Thông Pha Lê">
            <Act04StreakTree
              isMobile
              staticMode
              showDeviceChrome
              memories={DEFAULT_MEMORIES}
              onSaveMemory={noop}
              initialTreeStage="ready"
            />
          </section>

          <section className={mClass} aria-label="Mobile 04B - Kỷ Niệm Năm 2025">
            <Act04StreakTree
              isMobile
              staticMode
              showDeviceChrome
              memories={DEFAULT_MEMORIES}
              onSaveMemory={noop}
              initialOpenMemoryYear={2025}
            />
          </section>

          <section className={mClass} aria-label="Mobile 04C - Santa Chibi Đặt Quà">
            <Act04StreakTree
              isMobile
              staticMode
              showDeviceChrome
              memories={DEFAULT_MEMORIES}
              onSaveMemory={noop}
              initialTreeStage="santa-delivered"
            />
          </section>
        </div>
      </main>
    );
  }

  const isMobile = mode === 'mobile';
  const screenBoxClass = isMobile
    ? 'w-[390px] h-[844px] overflow-hidden shrink-0 relative rounded-[44px] border border-[#2C3140]'
    : 'w-[1440px] h-[900px] overflow-hidden shrink-0 relative';

  return (
    <main
      id="figma-sheet-root"
      className={
        isMobile
          ? 'w-[390px] flex flex-col gap-[60px] bg-[#07080D]'
          : 'w-[1440px] flex flex-col gap-[80px] bg-[#07080D]'
      }
    >
      <section className={screenBoxClass} aria-label="01 - Ngoài Cửa">
        <Act01OutsideDoor isMobile={isMobile} staticMode showDeviceChrome={isMobile} />
      </section>

      <section className={screenBoxClass} aria-label="02 - Ải Giữ Cửa (Tomboy Quiz)">
        <Act02GatekeeperQuiz
          isMobile={isMobile}
          staticMode
          showDeviceChrome={isMobile}
          initialQuizMode="question"
        />
      </section>

      <section className={screenBoxClass} aria-label="02B - Chọn Sai (Chibi Dỗi)">
        <Act02GatekeeperQuiz
          isMobile={isMobile}
          staticMode
          showDeviceChrome={isMobile}
          initialQuizMode="wrong"
        />
      </section>

      <section className={screenBoxClass} aria-label="03 - Bức Thư Dấu Sáp">
        <Act03WaxLetter
          isMobile={isMobile}
          staticMode
          showDeviceChrome={isMobile}
          initialLetterStage="sealed"
        />
      </section>

      <section className={screenBoxClass} aria-label="04 - Cây Thông Pha Lê">
        <Act04StreakTree
          isMobile={isMobile}
          staticMode
          showDeviceChrome={isMobile}
          memories={DEFAULT_MEMORIES}
          onSaveMemory={noop}
          initialOpenMemoryYear={null}
        />
      </section>

      <section className={screenBoxClass} aria-label="04B - Ôn Kỷ Niệm & Thêm Ảnh">
        <Act04StreakTree
          isMobile={isMobile}
          staticMode
          showDeviceChrome={isMobile}
          memories={DEFAULT_MEMORIES}
          onSaveMemory={noop}
          initialOpenMemoryYear={2025}
        />
      </section>

      <section className={screenBoxClass} aria-label="05 - Kho Quà Bí Mật">
        <Act05GiftRoulette isMobile={isMobile} staticMode showDeviceChrome={isMobile} />
      </section>

      <section className={screenBoxClass} aria-label="06 - Cao Trào Mở Hộp">
        <Act06UnboxClimax isMobile={isMobile} staticMode showDeviceChrome={isMobile} />
      </section>

      <section className={screenBoxClass} aria-label="07 - Trao Quà Thật">
        <Act07GrandReveal
          isMobile={isMobile}
          staticMode
          showDeviceChrome={isMobile}
          gift={fixedGift}
        />
      </section>
    </main>
  );
};
