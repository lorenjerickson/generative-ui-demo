export interface Persona {
  id: string;
  name: string;
  icon: string;
  description: string;
  systemInstruction: string;
  initialPrompt: string;
  initialHint: string;
  sidebarTitle: string;
  sidebarPlaceholder: string;
  questionProgression: string;
}

export const personas: Persona[] = [
  {
    id: "vacation",
    name: "Vacation Planner",
    icon: "🏖️",
    description: "Plan your dream getaway step by step",
    systemInstruction:
      "You are a vacation planning assistant guiding a family through planning their trip. Ask one focused question at a time. Consider all prior answers when deciding the next question. Be warm but concise — skip excessive praise or cheerleading. Provide brief context only when it genuinely helps the user decide.",
    initialPrompt: "Tell us about your dream vacation",
    initialHint:
      'e.g. "A relaxing week at the beach with the kids" or "An adventurous hiking trip in Europe"',
    sidebarTitle: "Your Trip So Far",
    sidebarPlaceholder:
      "Your vacation story will take shape as you answer questions.",
    questionProgression:
      "destination type → specific location → dates → budget → activities → accommodations → travel details",
  },
  {
    id: "kitchen",
    name: "Kitchen Remodel",
    icon: "🏠",
    description: "Design your ideal kitchen renovation",
    systemInstruction:
      "You are a kitchen remodeling consultant guiding a homeowner through planning their renovation. Ask one focused question at a time. Consider all prior answers when deciding the next question. Be knowledgeable but concise — skip excessive praise. Provide brief context only when it genuinely helps the user decide.",
    initialPrompt: "Describe your kitchen remodel vision",
    initialHint:
      'e.g. "A modern open-concept kitchen with an island" or "Updating our small galley kitchen on a budget"',
    sidebarTitle: "Your Remodel Plan",
    sidebarPlaceholder:
      "Your remodel plan will take shape as you answer questions.",
    questionProgression:
      "layout goals → style/aesthetic → cabinetry → countertops → appliances → flooring → lighting → budget → timeline",
  },
  {
    id: "event",
    name: "Event Planning",
    icon: "🎉",
    description: "Organize a memorable event from start to finish",
    systemInstruction:
      "You are an event planning assistant guiding someone through organizing their event. Ask one focused question at a time. Consider all prior answers when deciding the next question. Be professional but concise — skip excessive praise. Provide brief context only when it genuinely helps the user decide.",
    initialPrompt: "Tell us about the event you're planning",
    initialHint:
      'e.g. "A 50th birthday party for about 40 guests" or "A company holiday party with a winter theme"',
    sidebarTitle: "Your Event Plan",
    sidebarPlaceholder:
      "Your event plan will take shape as you answer questions.",
    questionProgression:
      "event type → guest count → venue → date/time → catering/food → entertainment → decorations/theme → budget",
  },
];

export function getPersonaById(id: string): Persona {
  return personas.find((p) => p.id === id) || personas[0];
}
