Prompts

Create a turbo monorepo that contains a complete working solution for a generative user interface demo. This app present a user interface that asks a series of questions, where previous responses influence the next best question to ask. The goal is to provide a conversational interface to planning a family vacation. The repo will consist of the following packages. The solution uses typescript and tailwindcss. The repo will be created in the /home/loren/generative-ui-demo directory.

apps/web - a @tanstack/start based application that provides the main user interface
packages/core - a vite library-mode package containing common source and assets
packages/config - a vite library-mode package that encapsulate all configuration aspects of the total solution

Each of these apps is described in more detail below.

# apps/web

This app provides a conversational user interface for a family planning a summer vacation. It is built with @tanstack/start and uses server functions to interface with generative AI providers, defaulting to Google Gemini 3.1 Pro, to begin a conversation by asking for general infomration about the family's dream vacation. As answers are given the app uses the response to ask the generative AI provider for the next best questions to ask. The provider should return a small list, no more than three, of the most important areas to explore that are represented by buttons in the conversational UI for convenience to the user. The user may at any time choose to provide a free-from text response that should be evaluated by the generative AI provider in the context of the preceeding conversation. The app should also offer an escape hatch to let the user return to previously unexplored, but important topics. A running list of planning details is captured and displayed at all times. This can be represented as a loose timeline, but the user should be allowed to rearrange planning details along the timeline as they wish.

# packages/core

This is just a vite library-mode package to encapsulate shared source and assets, on the chance that another app might be introduced that would need to conform to the same design and usability standards. All UI components are included here.

# packages/config

This is a vite library-mode project that encapsulates and exports ALL aspects of configuration affecting this solution. Rather than exposing configuration values as raw data, it exposes a config API that the main app can call to get specific configuration elements. This API is defined in terms of semantic names, such as getTypescriptConfig, getGetAIConfig, etc. Properties on the objects returned by these calls have semantic names, such as genAiApiKey, etc. Config slices that must adhere to existing contracts are returned as those contracts require.

Implement a bright, happy tailwindcss theme and use it consistently across all packages.

---

when an AI request is made, instruct the service to return a shortlist of next best actions based on the generated response. When the response is received represent those actions as buttons below the response. clicking on a button composes a relevant prompt to explore the recommended action and continues the conversation.

---

this is fine, but it feels like just a skin layered over any of a dozen AI chat interfaces. I'm after an experience that is more like turbotax, where a question is asked along with some supporting material, and a list of selections is offered. I would want the user to be able to provide a free-form answer to almost any question if the offered selections don't match what they want, but the intent should be to answer the question being asked. Remodel the user experience to focus on a question/answer format. It's okay to provide a little positive feedback along the way, but don't overdo it. Not every answer needs a "hey, that's a great idea" response. Again, the collective answers given should be considered when deciding which next question to ask.

---

change the user experience to start with a free text question asking the user to describe the type of vacation they want, then use that reponse to compose the next best question, also allow the user enter a "something else" free text response to any question asked

---

instead of just showing the list of user choices in the sidebar, update the sidebar with a narrative description of the user's vacation distilled from all the choices they've made through the process. Highlight phrases in the description that relate to specific choices

---

the color contrast seems a little weak in places. use more saturated or darker versions of the color palette to improve this.
