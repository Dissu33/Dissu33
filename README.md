<h1>
  <picture>
    <source media="(max-width: 640px)" srcset="https://raw.githubusercontent.com/Dissu33/Dissu33/main/assets/cover-mobile.webp">
    <img src="./assets/cover.webp" width="100%" alt="Deepak Chauhan (@Dissu33) · Full stack developer working with React, Next.js, and Node.js">
  </picture>
</h1>

I’m Deepak. I build full stack web apps, from the screen you click to the code that runs after. One detail I care about is what a chat does when a message arrives while you’re still reading. You can try that design decision below.

[Selected projects](#selected-projects) · [Try the scroll test](#try-the-scroll-test) · [Portfolio](https://deepak-chauhan-portfolio-flax.vercel.app/) · [Get in touch](https://deepak-chauhan-portfolio-flax.vercel.app/#contact)

## Selected projects

<a href="https://github.com/Dissu33/TARS-Assignment">
  <picture>
    <source media="(max-width: 640px)" srcset="https://raw.githubusercontent.com/Dissu33/Dissu33/main/assets/tars-trace-mobile.svg">
    <img src="./assets/tars-trace.svg" width="100%" alt="Tars Chat · A Convex mutation saves a message, updates the conversation preview, and clears the sender’s typing indicator if present. Open the repository.">
  </picture>
</a>

**Tars Chat** supports direct and group conversations. A single Convex mutation keeps the saved message, the sidebar preview, and the sender’s typing status in step. [Follow a message through the backend ↗](https://github.com/Dissu33/TARS-Assignment/blob/master/convex/messages.ts#L6-L43)

### Try the scroll test

A teammate sends a message. Pick where you are in the conversation to see how the interface responds.

<details>
  <summary><strong>I’m reading older messages</strong></summary>

The reading position stays put. A “↓ New messages” button appears so you can jump when you’re ready.

<img src="./assets/scroll-history.svg" width="570" alt="Example chat with its earlier messages still visible and a New messages button underneath.">

</details>

<details>
  <summary><strong>I’m already at the bottom</strong></summary>

The new message scrolls into view automatically. The component treats anything within 80 pixels of the bottom as caught up, so a few pixels of scroll don’t change the behavior.

<img src="./assets/scroll-latest.svg" width="570" alt="Example chat with the latest incoming message visible at the bottom.">

</details>

[Read the scroll logic ↗](https://github.com/Dissu33/TARS-Assignment/blob/master/src/components/chat/ChatArea.tsx#L66-L97)

<a href="https://deepak-chauhan-portfolio-flax.vercel.app/projects/dealzone">
  <picture>
    <source media="(max-width: 640px)" srcset="https://raw.githubusercontent.com/Dissu33/Dissu33/main/assets/deelzone-mobile.webp">
    <img src="./assets/deelzone-spread.webp" width="100%" alt="DeelZone · Screenshot of the negotiation app’s public entry screen. Open the case study.">
  </picture>
</a>

**DeelZone** lets a paying party and a receiving party check whether their settlement expectations overlap. Each gets a different set of inputs in the same session. The public FAQ explains how to join before either person needs an account. [Explore the case study ↗](https://deepak-chauhan-portfolio-flax.vercel.app/projects/dealzone)

<a href="https://deepak-chauhan-portfolio-flax.vercel.app/projects/stylenest">
  <picture>
    <source media="(max-width: 640px)" srcset="https://raw.githubusercontent.com/Dissu33/Dissu33/main/assets/stylenest-mobile.webp">
    <img src="./assets/stylenest-spread.webp" width="100%" alt="StyleNest · Screenshot of the beauty booking demo. Open the case study.">
  </picture>
</a>

**StyleNest** connects a service, a professional, and a time slot in one React booking flow. Its mock API saves the appointment in browser storage, so you can refresh and still find the booking. [Inspect the booking API ↗](https://github.com/Dissu33/Style-nest/blob/main/src/utils/api.js#L106-L130)

## More from my workbench

| Project | A small part worth opening |
| --- | --- |
| **DoubleShot Coffee** | The admin can download reservations, messages, and newsletter subscribers together. [See how the JSON export works ↗](https://github.com/Dissu33/doubleshot/blob/main/src/pages/AdminPage.jsx#L326-L344) |
| **UFit** | A React calculator converts height from centimetres to metres, calculates BMI, and updates the result on screen. [Read the component ↗](https://github.com/Dissu33/UFIT_/blob/main/src/pages/BMICalculator.jsx#L55-L81) |

## Toolkit

| Interface | Server & background jobs | Data |
| --- | --- | --- |
| React, Next.js, TypeScript, Tailwind CSS | Node.js, Express, Redis, BullMQ | PostgreSQL, MySQL, MongoDB, Supabase |

[Explore my portfolio ↗](https://deepak-chauhan-portfolio-flax.vercel.app/) · [Contact me ↗](https://deepak-chauhan-portfolio-flax.vercel.app/#contact)
