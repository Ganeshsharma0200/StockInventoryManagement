const voiceStories = {
  en: `Today I am recording my voice for Voice Bridge Meet in my natural speaking style. I will speak clearly, calmly, and honestly, as if I am explaining something important to a friend. My voice has its own rhythm, accent, pauses, and energy. This sample should help the system understand how I sound when I speak normally. I may use soft words, strong words, questions, and short sentences so the model can hear different patterns. I give permission to use this recording only for my own translated meeting audio. It should not be used to copy another person, mislead anyone, or create fake identity. In a real meeting, I want people who speak other languages to understand my message without losing the feeling of my voice. Technology should reduce noise, protect privacy, translate meaning, and keep communication respectful. I know the first version may not be perfect, but every clear recording makes the system better. This sample belongs to me, and I can delete it whenever I choose. I am ready to build a safer voice bridge. I will speak from the heart, using everyday words, steady breath, and natural pronunciation so future translations can sound close to me again today.`,
  hi: `Aaj main Voice Bridge Meet ke liye apni awaaz record kar raha hoon, bilkul apne natural bolne ke tareeke mein. Main saaf, dheere, aur imaandari se bolunga, jaise main kisi dost ko zaroori baat samjha raha hoon. Meri awaaz ka apna rhythm, accent, rukne ka tareeka, aur energy hai. Yeh sample system ko samajhne mein madad karega ki main aam taur par kaise bolta hoon. Main kuch naram shabd, kuch mazboot shabd, sawal, aur chhote vakya bol sakta hoon, taaki model alag patterns sun sake. Main permission deta hoon ki yeh recording sirf meri translated meeting audio ke liye use ho. Iska use kisi aur insaan ki nakal, dhokha, ya fake identity banane ke liye nahi hona chahiye. Meeting mein main chahta hoon ki doosri language bolne wale log meri baat samjhein, par meri awaaz ka ehsaas bana rahe. Technology ko noise kam karna, privacy bachani, meaning translate karna, aur communication respectful rakhna chahiye. Yeh awaaz meri hai, aur main ise kabhi bhi delete kar sakta hoon. Main apni native language mein bol raha hoon, taki training meri asli bolne ki style, speed, tone, aur pronunciation ko behtar tareeke se samajh sake aaj meeting ke andar sahi tarah sunai de.`,
};

const languageLabels = {
  en: "English",
  hi: "Hindi",
};

export function getVoiceStory(languageCode = "en") {
  const code = voiceStories[languageCode] ? languageCode : "en";
  const text = voiceStories[code];

  return {
    code,
    languageLabel: languageLabels[code],
    text,
    wordCount: text.trim().split(/\s+/).length,
  };
}
