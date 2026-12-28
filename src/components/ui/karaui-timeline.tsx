"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  type Transition,
} from "motion/react";
import {
  createContext,
  useContext,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { EASE_OUT, SPRING_GLIDE, SPRING_SWAP } from "@/lib/motion/ease";
import { cn } from "@/lib/utils/cn";
import { Badge, type SsaBadgeVariant } from "@/components/ui/Badge";

export type TimelineStatus = "done" | "current" | "upcoming";

type TimelineContextValue = {
  root?: RefObject<HTMLElement | null>;
  reduce: boolean;
  orientation: "vertical" | "horizontal";
  variant: "default" | "branch";
  staggerBase: number;
};

const TimelineContext = createContext<TimelineContextValue>({
  reduce: false,
  orientation: "horizontal",
  variant: "default",
  staggerBase: 0,
});

export interface TimelineProps {
  children: ReactNode;
  scrollContainer?: RefObject<HTMLElement | null>;
  className?: string;
  orientation?: "vertical" | "horizontal";
  /** Branch lane styling (gold accent) for application history. */
  variant?: "default" | "branch";
  staggerBase?: number;
  /** When true, skip built-in track lines (e.g. parent draws a unified SVG spine). */
  hideTrack?: boolean;
}

const DOT_POP: Transition = {
  type: "spring",
  stiffness: 520,
  damping: 22,
  mass: 0.6,
};
const CONTENT_IN: Transition = { duration: 0.45, ease: EASE_OUT };
const PULSE: Transition = {
  duration: 1.6,
  ease: EASE_OUT,
  repeat: Number.POSITIVE_INFINITY,
};

export function Timeline({
  children,
  scrollContainer,
  className,
  orientation = "horizontal",
  variant = "default",
  staggerBase = 0,
  hideTrack = false,
}: TimelineProps) {
  const reduce = Boolean(useReducedMotion());
  const listRef = useRef<HTMLOListElement>(null);
  const isHorizontal = orientation === "horizontal";

  const { scrollYProgress, scrollXProgress } = useScroll({
    target: listRef,
    container: scrollContainer,
    axis: isHorizontal ? "x" : "y",
    offset: isHorizontal
      ? ["start end", "end start"]
      : ["start 0.8", "end end"],
  });

  const rawProgress = isHorizontal ? scrollXProgress : scrollYProgress;
  const progress = useSpring(rawProgress, SPRING_GLIDE);

  const trackMuted =
    variant === "branch" ? "bg-[var(--ah-branch-gold,#bf8521)]/25" : "bg-border";
  const trackActive =
    variant === "branch"
      ? "bg-[var(--ah-branch-gold,#bf8521)]"
      : "bg-[var(--ssa-primary)]";

  return (
    <TimelineContext.Provider
      value={{
        root: scrollContainer,
        reduce,
        orientation,
        variant,
        staggerBase,
      }}
    >
      <div
        className={cn(
          "relative",
          isHorizontal ? "min-w-max px-1 pb-1" : "py-1",
          className,
        )}
      >
        {isHorizontal ? (
          hideTrack ? null : (
          <>
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-4 left-4 right-4 h-px",
                trackMuted,
              )}
            />
            <motion.span
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-4 left-4 h-px w-[calc(100%-2rem)] origin-left",
                trackActive,
              )}
              style={{ scaleX: reduce ? 1 : progress }}
            />
          </>
          )
        ) : hideTrack ? null : (
          <>
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-2 bottom-2 left-[15.5px] w-px",
                trackMuted,
              )}
            />
            <motion.span
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-2 bottom-2 left-[15.5px] w-px origin-top",
                trackActive,
              )}
              style={{ scaleY: reduce ? 1 : progress }}
            />
          </>
        )}
        <ol
          ref={listRef}
          className={cn(
            "relative flex",
            isHorizontal
              ? "flex-row items-start gap-8 pt-0"
              : "flex-col gap-8",
          )}
        >
          {children}
        </ol>
      </div>
    </TimelineContext.Provider>
  );
}

export interface TimelineItemProps {
  title: ReactNode;
  date?: ReactNode;
  dateTime?: string;
  description?: ReactNode;
  icon?: ReactNode;
  status?: TimelineStatus;
  statusLabel?: string;
  children?: ReactNode;
  className?: string;
  staggerIndex?: number;
  /** Center of the milestone dot — used for measured SVG spines. */
  markerRef?: RefObject<HTMLDivElement | null>;
}

const STATUS_LABEL: Record<TimelineStatus, string> = {
  done: "Completed",
  current: "In progress",
  upcoming: "Upcoming",
};

function timelineItemStatusVariant(status: TimelineStatus): SsaBadgeVariant {
  if (status === "done") return "verified";
  if (status === "current") return "awaiting";
  return "neutral";
}

export function TimelineItem({
  title,
  date,
  dateTime,
  description,
  icon,
  status,
  statusLabel,
  children,
  className,
  staggerIndex = 0,
  markerRef,
}: TimelineItemProps) {
  const { root, reduce, orientation, variant, staggerBase } =
    useContext(TimelineContext);
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { root, once: true, amount: 0.35 });
  const shown = inView || reduce;
  const isHorizontal = orientation === "horizontal";
  const delay = (staggerBase + staggerIndex) * 0.065;

  const doneDot =
    variant === "branch"
      ? "border-[var(--ah-branch-gold,#bf8521)] bg-[var(--ah-branch-gold,#bf8521)] text-white"
      : "border-[var(--ssa-primary)] bg-[var(--ssa-primary)] text-white";
  const currentDot =
    variant === "branch"
      ? "border-[var(--ah-branch-gold,#bf8521)] bg-background text-[var(--ah-branch-gold,#bf8521)]"
      : "border-[var(--ssa-primary)] bg-background text-[var(--ssa-primary)]";

  return (
    <li
      ref={ref}
      aria-current={status === "current" ? "step" : undefined}
      className={cn(
        "relative",
        isHorizontal
          ? "flex w-[clamp(6.75rem,11vw,9rem)] shrink-0 flex-col items-center text-center"
          : "flex gap-4",
        className,
      )}
    >
      <div
        ref={markerRef}
        data-timeline-marker=""
        className={cn(
          "relative z-10 grid shrink-0 place-items-center",
          isHorizontal ? "size-8" : "size-8",
        )}
      >
        {status === "current" && !reduce ? (
          <motion.span
            aria-hidden
            className={cn(
              "absolute inset-0 rounded-full",
              variant === "branch" ? "bg-[var(--ah-branch-gold)]/25" : "bg-primary/25",
            )}
            initial={{ scale: 1, opacity: 0 }}
            animate={shown ? { scale: [1, 1.7], opacity: [0.6, 0] } : undefined}
            transition={PULSE}
          />
        ) : null}
        {status === "current" && reduce ? (
          <span
            aria-hidden
            className="absolute -inset-1 rounded-full border border-primary/30"
          />
        ) : null}
        <motion.span
          aria-hidden
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: shown ? 1 : 0 }}
          transition={{ ...DOT_POP, delay: reduce ? 0 : delay }}
          className={cn(
            "relative grid size-8 place-items-center rounded-full border text-[13px] [&>svg]:size-3.5",
            status === "done" && doneDot,
            status === "current" && currentDot,
            (status === "upcoming" || !status) &&
              "border-border bg-background text-muted-foreground",
          )}
        >
          {icon ?? (
            <span
              className={cn(
                "size-2 rounded-full",
                status === "done"
                  ? "bg-white"
                  : status === "current"
                    ? variant === "branch"
                      ? "bg-[var(--ah-branch-gold,#bf8521)]"
                      : "bg-[var(--ssa-primary)]"
                    : "bg-muted-foreground/50",
              )}
            />
          )}
        </motion.span>
      </div>

      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: isHorizontal ? 6 : 0, x: isHorizontal ? 0 : -8 }}
        animate={
          shown
            ? { opacity: 1, y: 0, x: 0 }
            : undefined
        }
        transition={
          reduce
            ? { duration: 0.2 }
            : {
                opacity: { duration: 0.45, ease: EASE_OUT, delay },
                y: { ...SPRING_SWAP, delay },
                x: isHorizontal ? undefined : { ...SPRING_SWAP, delay },
              }
        }
        className={cn(
          "min-w-0",
          isHorizontal ? "mt-3 w-full px-0.5" : "flex-1 pt-1",
        )}
      >
        <div
          className={cn(
            "flex flex-wrap gap-x-2 gap-y-1",
            isHorizontal ? "justify-center" : "items-center",
          )}
        >
          {date ? (
            <time
              dateTime={dateTime}
              className="text-[0.68rem] font-semibold tabular-nums text-muted-foreground"
            >
              {date}
            </time>
          ) : null}
          {status && (statusLabel ?? STATUS_LABEL[status]) ? (
            <Badge
              variant={timelineItemStatusVariant(status)}
              className="karaui-timeline__status-badge"
            >
              {statusLabel ?? STATUS_LABEL[status]}
            </Badge>
          ) : null}
        </div>
        <h3
          className={cn(
            "mt-1 text-[0.72rem] font-semibold leading-snug text-[var(--ssa-earth)] dark:text-[var(--text-primary)]",
            isHorizontal && "line-clamp-3 text-balance",
          )}
        >
          {title}
        </h3>
        {description ? (
          <p className="mt-0.5 text-[0.62rem] font-semibold tabular-nums text-muted-foreground">
            {description}
          </p>
        ) : null}
        {children}
      </motion.div>
    </li>
  );
}

export default Timeline;