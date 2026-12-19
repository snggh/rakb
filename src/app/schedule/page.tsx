import type { Metadata } from "next";
import { rundown } from "@/content/schedule";

export const metadata: Metadata = {
  title: "Schedule",
  description: "Run of the day for Ruang Aksara Keyboard Meetup Vol. 2.",
};

export default function SchedulePage() {
  return (
    <main>
      <section className="wrap pt-16 pb-20">
        <p className="page-kicker">Schedule</p>
        <h1 className="page-title mb-9">Run of the day</h1>
        <div className="panel table-shell">
          <table className="table">
            <thead>
              <tr>
                <th className="w-40">Time</th>
                <th>Session</th>
                <th className="w-36">Floor</th>
              </tr>
            </thead>
            <tbody>
              {rundown.map((row) => (
                <tr key={row.time + row.title}>
                  <td className="whitespace-nowrap font-mono text-ui text-(--color-text)">{row.time}</td>
                  <td>
                    <div className="font-medium">{row.title}</div>
                    <div className="text-ui-sm text-(--dimmer)">{row.note}</div>
                  </td>
                  <td className="text-ui text-(--dim)">{row.room}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
