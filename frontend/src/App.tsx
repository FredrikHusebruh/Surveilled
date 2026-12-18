import { useState } from "react";
import type { ReactNode } from "react";
import { AlarmOverlay } from "./components/AlarmOverlay.tsx";
import { Briefing } from "./components/Briefing.tsx";
import { Button } from "./components/Button.tsx";
import { Controls } from "./components/Controls.tsx";
import { CookieNotice } from "./components/CookieNotice.tsx";
import { Desk } from "./components/Desk.tsx";
import { DevTools } from "./components/DevTools.tsx";
import { HelpButton } from "./components/HelpButton.tsx";
import { LetterScreen } from "./components/LetterScreen.tsx";
import { MessageLine } from "./components/MessageLine.tsx";
import { PosterPage } from "./components/PosterPage.tsx";
import { RecordScreen } from "./components/RecordScreen.tsx";
import { Report } from "./components/Report.tsx";
import { RulesCard } from "./components/RulesCard.tsx";
import { SoundButton } from "./components/SoundButton.tsx";
import { SpaceBar } from "./components/SpaceBar.tsx";
import { StartPage } from "./components/StartPage.tsx";
import { TrainingOffer } from "./components/TrainingOffer.tsx";
import { TrainingScreen } from "./components/TrainingScreen.tsx";
import { TypewriterFrame } from "./components/TypewriterFrame.tsx";
import { TRAINING, romanNumeral } from "./game/copy.ts";
import { useCookieNotice } from "./hooks/useCookieNotice.ts";
import { useDaily } from "./hooks/useDaily.ts";
import { useRecordOpening } from "./hooks/useRecordOpening.ts";
import { useReport } from "./hooks/useReport.ts";
import { useShareCard } from "./hooks/useShareCard.ts";
import { useSideSheet } from "./hooks/useSideSheet.ts";
import { useStanding } from "./hooks/useStanding.ts";
import { useTrainingDone } from "./hooks/useTrainingDone.ts";
import { wakeSound } from "./lib/sound.ts";

/** A training record being played, and whether the orders opened it (so it leads back to them). */
type TrainingVisit = { level: number; fromOrders: boolean };

const LAST_TRAINING = 4;

/**
 * The one page. Every visit starts at the Ministry's poster (`PosterPage`). A record that hasn't been opened is a sealed folder on the desk (`Desk`); opened,
 * its orders unfold on the desk with Start operation under them. Everything after that is a sheet
 * in the typewriter (`TypewriterFrame`), exactly one screen tall: the record's sheet
 * (`RecordScreen`) with the hints as keys. When a record closes, the typewriter sinks away and the resistance's report slides up onto the desk as a letter (`LetterScreen`), and the "?"
 * feeds the rules in as a sheet in its place; "Back to record" returns to the record, which stays mounted
 * underneath, and Show report brings the report back. A training record is played on its own sheet; the day's
 * typewriter stays mounted underneath, hidden, so the orders don't type themselves out again on
 * return. The cookie notice sits at the foot of the desk, or on the machine, until acknowledged.
 */
export default function App() {
  const play = useDaily();
  const { daily, level, game } = play;
  const opening = useRecordOpening(level);
  const cookieNotice = useCookieNotice();
  const [helpOpen, setHelpOpen] = useState(false);
  // In memory only: every visit starts at the poster.
  const [onDuty, setOnDuty] = useState(false);
  const [training, setTraining] = useState<TrainingVisit | null>(null);
  const trainingDone = useTrainingDone();
  const onStartPage = daily !== null && level !== null && level.state === "open";
  const closed = game !== null && game.status !== "play";
  const recordKey = daily !== null && level !== null ? `${daily.day}:${level.level}` : null;
  // The report only comes once the record is in front of the player: never behind the poster or
  // under a training record, so its beat to see the board, its focus move and Escape all happen
  // where the letter will appear.
  const report = useReport(closed && onDuty && training === null ? recordKey : null, game?.status === "lost");

  const dayOver = daily !== null && daily.outcome !== "playing";
  // Refreshed each time the report opens: other time zones keep finishing the same day.
  const standing = useStanding(dayOver ? daily.day : null, report.open);
  const shareCard = useShareCard(
    daily,
    play.streakDays,
    standing.status === "ready" ? standing.standing : null,
    play.notify,
  );

  // The report (a letter on the desk) or the rules (a sheet fed into the typewriter in the record's place).
  const side = report.open ? "report" : helpOpen ? "rules" : null;
  const closeSide = side === "report" ? report.hide : () => setHelpOpen(false);
  const sideHeading = useSideSheet(side, closeSide);
  const lettered = side === "report" && daily !== null && level !== null && game !== null;
  // The typewriter rises back into view only when this record's letter goes (Back to record),
  // never when another record's sheet is fed in: that is the paper feed's alone.
  const [lastLetter, setLastLetter] = useState({ lettered, recordKey });
  const [rising, setRising] = useState(false);
  if (lastLetter.lettered !== lettered || lastLetter.recordKey !== recordKey) {
    setLastLetter({ lettered, recordKey });
    setRising(lastLetter.lettered && !lettered && lastLetter.recordKey === recordKey);
  }

  const startTraining = (trainingLevel: number, fromOrders: boolean) => {
    wakeSound();
    setTraining({ level: trainingLevel, fromOrders });
  };
  const notice = cookieNotice.visible && (
    <CookieNotice onAcknowledge={cookieNotice.acknowledge} />
  );

  let screen: ReactNode;
  if (!onDuty) {
    screen = (
      <PosterPage
        dayNumber={daily?.dayNumber ?? null}
        notice={notice}
        onReport={() => {
          wakeSound();
          setOnDuty(true);
        }}
        onTraining={() => startTraining(1, false)}
      />
    );
  } else if (onStartPage && opening.phase !== "briefing") {
    screen = (
      <Desk dayNumber={daily.dayNumber} day={daily.day} toppled={daily.outcome === "toppled"} notice={notice}>
        <StartPage
          dayNumber={daily.dayNumber}
          level={level}
          numeral={romanNumeral(level.level - 1)}
          total={romanNumeral(daily.levels.length - 1)}
          opening={opening.phase === "opening"}
          message={play.message}
          onOpen={() => {
            wakeSound();
            opening.open();
          }}
          onOpened={opening.opened}
          onTraining={() => startTraining(1, false)}
        />
      </Desk>
    );
  } else if (onStartPage) {
    // The orders, out of the folder and on the desk. Start operation is what starts the record and
    // its clock, and feeds the record's sheet into the typewriter.
    const trainingFirst = trainingDone.trainingFirst(level.level);
    const offering = trainingFirst && training === null;
    screen = (
      // The training offer is a modal dialog, which makes the desk under it inert, so the cookie
      // notice waits until the offer is answered instead of sitting there unusable.
      <Desk dayNumber={daily.dayNumber} day={daily.day} toppled={daily.outcome === "toppled"} notice={offering ? undefined : notice} fixedHeight>
        <Briefing
          dayNumber={daily.dayNumber}
          level={level.level}
          numeral={romanNumeral(level.level - 1)}
          total={romanNumeral(daily.levels.length - 1)}
          name={level.name}
          brief={level.brief}
        />
        {play.message.alert && <MessageLine message={play.message} />}
        <div className="flex gap-(--space-2)">
          <Button
            primary
            className="flex-1"
            disabled={play.pending}
            onClick={() => {
              wakeSound();
              play.openLevel(level.level);
            }}
          >
            Start operation
          </Button>
          <Button className="flex-1" onClick={() => startTraining(level.level, true)}>
            {TRAINING.open}
          </Button>
        </div>
        {/* Unmounted while a training is played: an open modal dialog would make it inert. */}
        {offering && (
          <TrainingOffer
            level={level.level}
            numeral={romanNumeral(level.level - 1)}
            onStart={() => startTraining(level.level, true)}
            onSkip={() => trainingDone.markDone(level.level)}
          />
        )}
      </Desk>
    );
  } else {
    const nextOpen = daily !== null && level !== null && daily.levels[level.level]?.state === "open";
    // While the letter is in, the typewriter sinks out of view (fixed, so it never makes the page
    // scroll) and stays mounted, inert; Back to record raises it again.
    const machineMotion = lettered
      ? "fixed inset-0 motion-safe:animate-sink motion-reduce:invisible"
      : rising
        ? "motion-safe:animate-rise"
        : "";
    screen = (
      <>
        <div className={machineMotion} inert={lettered}>
          <TypewriterFrame
            // The report is a letter on the desk, not a sheet: only the rules feed a new sheet in.
            sheet={`${side === "rules" ? "rules" : "record"}:${daily?.day ?? ""}:${level?.level ?? ""}`}
            notice={lettered ? undefined : notice}
            left={<SoundButton />}
            right={game !== null && <HelpButton open={helpOpen} onToggle={() => setHelpOpen((open) => !open)} />}
            paper={
              <>
                <div className={side === "rules" ? "hidden" : "contents"}>
                  <RecordScreen
                    daily={daily}
                    level={level}
                    game={game}
                    receivedAt={play.receivedAt}
                    selected={play.selected}
                    hinted={play.hinted}
                    reveal={play.reveal}
                    justMarked={play.justMarked}
                    alarm={play.alarm}
                    message={play.message}
                    onView={play.viewLevel}
                    onTap={play.tapCell}
                    onMark={play.markCell}
                  />
                </div>
                {side === "rules" && <RulesCard level={level?.level ?? 1} headingRef={sideHeading} />}
              </>
            }
          >
            {side === null && daily !== null && game !== null && game.status === "play" && (
              <Controls hints={daily.hintsAvailable} opening={play.opening} onHint={play.takeHint} />
            )}
            {side === null && closed && report.delivered && (
              <SpaceBar primary onClick={report.show}>
                Show report
              </SpaceBar>
            )}
            {side === "rules" && <SpaceBar onClick={closeSide}>Back to record</SpaceBar>}
          </TypewriterFrame>
        </div>
        {lettered && (
          <LetterScreen
            dayNumber={daily.dayNumber}
            day={daily.day}
            toppled={daily.outcome === "toppled"}
            recordNo={game.recordNo}
            notice={notice}
            actions={
              <>
                {nextOpen && (
                  <Button primary className="flex-1" onClick={() => play.viewLevel(level.level + 1)}>
                    Next record
                  </Button>
                )}
                {dayOver && (
                  <Button primary className="flex-1" onClick={shareCard.share}>
                    Share result
                  </Button>
                )}
                <Button className="flex-1" onClick={closeSide}>
                  Back to record
                </Button>
              </>
            }
          >
            <Report
              daily={daily}
              level={level.level}
              game={game}
              streakDays={play.streakDays}
              standing={standing}
              message={play.message}
              headingRef={sideHeading}
            />
          </LetterScreen>
        )}
      </>
    );
  }

  return (
    <main aria-busy={play.pending}>
      {training !== null && (
        <TrainingScreen
          key={training.level}
          level={training.level}
          finishLabel={trainingFinishLabel(training)}
          onFinish={() => setTraining(nextTraining(training))}
          onLeave={() => setTraining(null)}
          onFiled={trainingDone.markDone}
        />
      )}
      <div className={training === null ? "contents" : "hidden"}>
        {screen}
      </div>
      {import.meta.env.DEV && daily !== null && (
        <div className="mx-auto max-w-(--sheet-max) px-(--space-5) py-(--space-4)">
          <DevTools
            onReset={play.resetToday}
            onFirstVisit={play.firstVisit}
            levels={daily.levels}
            current={level?.level ?? null}
            onViewLevel={play.viewLevel}
          />
        </div>
      )}
      <AlarmOverlay alarm={play.alarm} />
    </main>
  );
}

/** The button that ends a filed training: back to the orders that opened it, else on to the next. */
function trainingFinishLabel(training: TrainingVisit): string {
  if (training.fromOrders) return TRAINING.backToOrders;
  return training.level < LAST_TRAINING ? TRAINING.next : TRAINING.done;
}

function nextTraining(training: TrainingVisit): TrainingVisit | null {
  if (training.fromOrders || training.level >= LAST_TRAINING) return null;
  return { level: training.level + 1, fromOrders: false };
}
