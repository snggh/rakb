import type { Metadata } from "next";
import type { Icon } from "@phosphor-icons/react";
import { CameraIcon } from "@phosphor-icons/react/dist/ssr/Camera";
import { HandbagIcon } from "@phosphor-icons/react/dist/ssr/Handbag";
import { KeyboardIcon } from "@phosphor-icons/react/dist/ssr/Keyboard";
import { StarFourIcon } from "@phosphor-icons/react/dist/ssr/StarFour";
import { UsersIcon } from "@phosphor-icons/react/dist/ssr/Users";
import { openAllDay, rundown, rundownStatus } from "@/content/schedule";

export const metadata: Metadata = {
  title: "Schedule",
  description: "How the day runs at Ruang Aksara Keyboard Meetup Vol. 2.",
};

const stationIcon: Record<(typeof openAllDay.items)[number]["id"], Icon> = {
  showcase: KeyboardIcon,
  meetup: UsersIcon,
  shops: HandbagIcon,
  artisan: StarFourIcon,
  photo: CameraIcon,
};

export default function SchedulePage() {
  return (
    <main>
      <section className="wrap pt-16 pb-20">
        <p className="page-kicker">
          Rundown{rundownStatus.draft ? <span className="text-(--color-accent-2)"> · Draft</span> : null}
        </p>
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <h1 className="page-title m-0">How the day runs</h1>
          {rundownStatus.draft ? <span className="tag tag-accent">{rundownStatus.badge}</span> : null}
        </div>

        <div className="rundown-grid">
          <ol className="rundown">
            {rundown.map((row) => (
              <li key={row.time + row.title} className="rundown-row">
                <time className="rundown-time" data-approximate={row.approximate ? "" : undefined}>
                  {row.approximate ? (
                    <>
                      <span aria-hidden="true">±</span>
                      <span className="sr-only">about </span>
                    </>
                  ) : null}
                  {row.time}
                </time>
                <div className="rundown-title">{row.title}</div>
                <div className="rundown-note">{row.note}</div>
              </li>
            ))}
          </ol>

          <aside className="open-all-day" aria-labelledby="open-all-day-label">
            <div id="open-all-day-label" className="mono open-all-day-label">
              {openAllDay.label}
            </div>
            <div className="open-all-day-hours">{openAllDay.hours}</div>
            <ul className="open-all-day-list">
              {openAllDay.items.map((item) => {
                const ItemIcon = stationIcon[item.id];
                return (
                  <li key={item.id}>
                    <ItemIcon size={20} weight="regular" aria-hidden="true" focusable="false" />
                    {item.title}
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>

        {rundownStatus.draft ? (
          <p className="rundown-footnote">{rundownStatus.note}</p>
        ) : null}
      </section>
    </main>
  );
}
