import { OutLink } from "@/components/links";
import { links } from "@/lib/constants";

const questions = [
  {
    question: "Can I use it today?",
    answer:
      "On Linux, yes: cargo, pip and npm all have 0.3.1, and there is no driver to install. On Windows everything works in our test VM, including a Zoom call, but the driver won't load on an ordinary PC yet. macOS isn't supported.",
  },
  {
    question: "Has an agent used it in a real call?",
    answer:
      'Yes. The example agent joined a Teams meeting openly, as "Pattie - AI agent", heard people through one device, stayed quiet until someone said its name, and answered through another. The code is in the repo.',
  },
  {
    question: "Does my app need admin rights?",
    answer:
      "No. On Windows the driver is installed once, as administrator. After that any app can create a device. On Linux nothing needs installing.",
  },
  {
    question: "What happens when my app crashes?",
    answer:
      "Its devices disappear, like unplugging hardware. We killed apps in the middle of streaming and Windows carried on.",
  },
  {
    question: "Why not a virtual cable?",
    answer:
      "A cable is something your users have to find, install and route by hand, and it has its own fixed name. A Pattie device is made by your app, named by your app, and gone when your app is.",
  },
  {
    question: "What are the limits?",
    answer:
      "32 devices at once, at 44.1, 48 or 96 kHz, with 1 to 8 channels. Python needs 3.14 or newer and Node.js needs 22.12 or newer.",
  },
];

export function Questions() {
  return (
    <section id="faq" className="grain bg-paper-deep relative py-24 lg:py-32">
      <div className="container-x relative grid gap-10 lg:grid-cols-[1fr_1.7fr]">
        <h2 className="big">Ask the kitchen.</h2>
        <div>
          {questions.map(({ question, answer }) => (
            <details
              key={question}
              name="faq"
              className="faq border-ink/20 border-t-2 last:border-b-2"
            >
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-xl font-bold">
                {question}
                <i className="text-tomato text-3xl leading-none not-italic" aria-hidden="true">
                  +
                </i>
              </summary>
              <p className="max-w-2xl pb-6 text-lg leading-relaxed">{answer}</p>
            </details>
          ))}
          <p className="mt-6">
            Something else?{" "}
            <OutLink href={links.issues} className="font-bold underline underline-offset-4">
              Open an issue
            </OutLink>
          </p>
        </div>
      </div>
    </section>
  );
}
