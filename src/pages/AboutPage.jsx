import { SOURCE_REQUIREMENTS } from '@/lib/deviceSources';

const sections = [
  {
    title: 'What this prototype is',
    body: [
      'A working design prototype for a home comfort map. It exists to explore how a household could read temperature and humidity room by room, log what changed, and see where comfort is uneven.',
      'Everything here is simulated. The home, the plan, the sensors, the readings and the weather are invented for the demo.',
    ],
  },
  {
    title: 'Where the numbers come from',
    body: [
      'Readings are generated once for the demo home and carry a real timestamp. A reading is shown as measured only while it is under 30 minutes old.',
      'Older readings stay visible but are labelled stale, with their age. An offline sensor keeps its last reading labelled offline — it is never dressed up as live data.',
      'Rooms with no sensor of their own are marked estimated only when a room next door is reporting right now; the estimate is the average of those neighbours and is labelled everywhere it appears. Rooms with no measured neighbour stay marked as having no data, with no number invented.',
    ],
  },
  {
    title: 'Photos and what they can tell you',
    body: [
      'A photo is attached to one object on the plan. Before it is saved, you choose what the photo shows and which room the object is in, and you confirm it.',
      'Photos are stored privately and are never analysed. A photo can help you remember where a vent, window or sensor sits. It cannot reveal insulation, hidden leaks, airtightness or exact airflow, and this demo never claims otherwise.',
    ],
  },
  {
    title: 'The timeline and cause',
    body: [
      'The timeline compares average readings from the 45 minutes before and after a logged change, using only readings that actually exist.',
      'Those comparisons describe what the sensors did around the same time. They do not show that the window, fan or HVAC change caused the difference. Where there are not enough readings on either side, the card says so rather than showing a delta.',
    ],
  },
  {
    title: 'Sensor checks are comparisons, not verdicts',
    body: [
      'The diagnostics view compares each sensor with other sensors of the same type on the same floor. A large gap is worth a look at where the sensor sits, but it is not proof that the sensor is wrong or that the room has a draft.',
      'This prototype does not calibrate sensors, model airflow, or evaluate HVAC equipment.',
    ],
  },
  {
    title: 'What it deliberately does not do',
    body: [
      'No live connection to HomeKit, Matter, thermostats or any real device — the routes below are unimplemented research ideas. No device control. No accounts, no cloud sensor service, and no paid analysis of photos or readings. A device can carry the system it belongs to as a label, but no reading in this demo comes from one.',
      'It is not a substitute for a home energy assessment, an HVAC technician or a moisture inspection.',
    ],
  },
  {
    title: 'Demo data stays in this browser',
    body: [
      'This standalone demo saves edits and photos only in this browser. Nothing is uploaded to Base44 or a cloud service. Clearing site storage removes local edits.',
      'People using the same browser profile can see your edits. Use fictional data, not private home photos.',
    ],
  },
  {
    title: 'Accessibility',
    body: [
      'Every room on the plan is a focusable control with a spoken label that includes its readings and their state. The same information is repeated in a plain list beside the plan, so nothing depends on the map alone.',
      'Measured, estimated, stale and unknown states are always written out in words as well as shown by colour or pattern. Motion is limited and respects a reduced-motion preference.',
    ],
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-12 pt-6 sm:px-6 lg:pt-10">
      <header>
        <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Demo notes</p>
        <h1 className="mt-1.5 font-display text-3xl leading-none sm:text-[2.6rem]">
          Assumptions and limits
        </h1>
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
          Read this before drawing any conclusion from the map. The point of the prototype is
          honest, careful comfort information — not confident-sounding guesses.
        </p>
      </header>

      <div className="mt-7 space-y-3">
        {sections.map((section) => (
          <section key={section.title} className="card-soft p-5 sm:p-6">
            <h2 className="font-display text-xl leading-snug">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <section className="mt-3 card-soft p-5 sm:p-6">
        <h2 className="font-display text-xl leading-snug">Connecting real homes and devices</h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
          Thermostats, multi-sensor systems, purifiers and fans can all feed a map like this one, but
          each route needs set-up outside this prototype. Here is what each actually takes.
        </p>
        <ul className="mt-3 space-y-2">
          {SOURCE_REQUIREMENTS.map((source) => (
            <li key={source.name} className="rounded-2xl bg-secondary/60 px-3 py-2.5">
              <p className="text-[12.5px] font-medium text-foreground">{source.name}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{source.how}</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{source.detail}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[11.5px] leading-relaxed text-muted-foreground">
          Whatever the source, a reading would arrive with its own timestamp and system name, and it
          would be labelled measured only while it is fresh. An account that stops reporting leaves
          its last reading marked stale — never passed off as live.
        </p>
        <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
          The fictional readings age in place. A stale label is expected if the demo stays open;
          reload keeps your edits, while Reset replaces both the demo readings and your local changes.
        </p>
      </section>

      <section className="mt-3 rounded-3xl border border-[#E4D9C6] bg-[#FAF4E8] p-5 sm:p-6">
        <h2 className="font-display text-xl leading-snug text-[#6A4E2A]">The short version</h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-[#7A5F2C]">
          Measured means fresh and from a sensor. Estimated means averaged from rooms next door and
          always labelled. Everything else is shown as stale, offline or unknown — never as a
          number you could mistake for a live reading.
        </p>
      </section>
    </div>
  );
}