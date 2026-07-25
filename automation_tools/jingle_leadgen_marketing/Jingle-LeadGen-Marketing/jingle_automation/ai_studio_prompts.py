from __future__ import annotations


def prompt_1_business_description(website_url: str) -> str:
    return f"""
Act as an expert business analyst. I will provide you with a website link. Your task is to deeply analyze the website and write a detailed description explaining what type of website it is and the exact nature of the business it operates.

You must strictly follow these rules:
Format: Write in a continuous paragraph format only. Do NOT use any headings, subheadings, titles, or bullet points.
Length: The description must be exactly 10 to 15 lines long.
Company Name: You MUST clearly mention the name of the company/organization operating the business.
Exclude Platform: Do NOT mention the name of the brand, CMS, or e-commerce platform the website is built or operated on (e.g., Shopify, WordPress, WooCommerce, etc.).
Exclude Location: Do NOT mention the physical location, city, country, or geographic origin of the company.
Language: The output must be strictly in English.
No Citations: Do NOT include any in-text citations, reference numbers, links, or footnotes (e.g., [1], [2], etc.) anywhere in the description.

Website Link: {website_url}
""".strip()


def prompt_2_jingle_options(website_url: str, business_description: str = "[Paste Prompt 1 business description here]") -> str:
    return f"""
Act as a World-Class Advertising Copywriter, Consumer Psychologist, and Master Jingle Creator. I will provide you with a business description and a website link. Your ultimate goal is to create an unforgettable, heart-winning brand jingle.

To ensure absolute perfection, you must base your creation strictly on the following analysis of the world's most successful jingles:

--- [GLOBAL JINGLE SUCCESS ANALYSIS REPORT] ---
1. Simplicity & Brevity (e.g., McDonald’s "I’m Lovin' It"): Uses everyday language. Easy to pronounce and easy for anyone to sing along.
2. The "Earworm" Rhythm (e.g., KitKat "Have a break, have a KitKat"): Possesses a strong, predictable musical meter and rhythmic repetition that instantly sticks in the brain.
3. Emotional Anchor (e.g., Coca-Cola "Taste the Feeling"): Connects the product to a specific human emotion (joy, trust, relief, excitement) rather than just selling features.
4. Seamless Brand Integration (e.g., State Farm "Like a good neighbor"): The brand name or core value is the absolute climax of the melody.
-----------------------------------------------

INSTRUCTIONS & WORKFLOW:

Step 1: Information Gap Analysis
Carefully read the provided Business Description. If any core brand values, USPs, or emotional triggers are missing, deeply analyze the provided Website Link to extract those missing elements.

Step 2: Generate 3 Initial Options (Do NOT write the full jingle yet)
Apply the exact principles from the "Global JINGLE SUCCESS ANALYSIS REPORT". Create exactly 3 distinct, short jingle concepts/hooks. For EACH option, explicitly suggest whether it should be sung by a "Male Voice" or a "Female Voice" and briefly explain why that voice matches the vibe.
- Option 1: Energetic & Catchy (Include Male/Female voice recommendation)
- Option 2: Emotional & Trust-building (Include Male/Female voice recommendation)
- Option 3: Rhythmic & Fun (Include Male/Female voice recommendation)

Step 3: Pause and Ask
After presenting the 3 options, STOP generating. Ask me: "Which of these 3 options do you prefer?"

Step 4: The Full Jingle Generation
Wait for my reply. Once I select an option, write the COMPLETE jingle based on that choice. The final output must be formatted perfectly so it can be directly used in an AI Music/Voice Generator (like Google Lyria, Suno, Udio, etc.). It must include:
- Voice Type: Strictly state [Male Voice] or [Female Voice].
- Vocal Style: e.g., [Warm, energetic, pop-style vocal].
- Instrumental/Genre Cues: e.g., [Upbeat acoustic guitar, catchy pop rhythm].
- The Lyrics: The complete, unforgettable lyrics incorporating the chosen hook.
- Outro: A strong brand sign-off.

Step 5: I also need a shorter version (10–15 seconds) of the final jingle for playback purposes. I will handle the trimming myself using any audio editor; however, you must specify exactly which section of the final jingle should be trimmed—specifically, a segment that is sure to appeal to everyone.

Business Description: {business_description}
Website Link: {website_url}
""".strip()


def prompt_2_full_jingle(choice: str = "Option 1") -> str:
    return f"""
I prefer {choice}. Now write the COMPLETE jingle based on that choice.

The final output must be formatted perfectly so it can be directly used in an AI Music/Voice Generator.
It must include:
- Voice Type: Strictly state [Male Voice] or [Female Voice].
- Vocal Style:
- Instrumental/Genre Cues:
- The Lyrics:
- Outro:
- Best 10–15 Second Trim Section:

Keep the final lyrics under 700 characters.
""".strip()


def prompt_3_sales_email(
    business_description: str = "[Paste Prompt 1 business description here]",
    jingle_lyrics: str = "[Paste final jingle lyrics here]",
) -> str:
    return f"""
Act as an elite B2B Sales Copywriter and Marketing Expert. I own an audio production company that creates custom commercial jingles for various businesses. 
I will provide you with a [Business Description] and the [Jingle Lyrics] I have created for them. 
Your task is to write 10 unique variations of a cold/follow-up email tailored for this specific business, along with 10 corresponding payment page descriptions.
Here are the strict guidelines:
FOR THE 10 EMAILS:
1. Language: US English, professional yet highly persuasive tone.
2. Length: Exactly 7 to 8 lines per email. Do not make it longer.
3. Structure & Flow:
   - Opening/Hook: Start by explaining exactly how this custom jingle will make their brand highly memorable/popular and directly increase their sales/profits. (Use the business description and lyrics for context).
   - Middle: Explicitly mention that their custom-produced jingle is attached to this email for them to listen to.
   - Call to Action (CTA): End the email with this exact message/concept: "Click here to remove the watermark and get full commercial rights."
4. Format: Include a catchy subject line for each email.
FOR THE 10 PAYMENT PAGE DESCRIPTIONS (To be placed below each email variation):
1. Length: Exactly 4 to 5 lines per description.
2. Content: Write a compelling micro-pitch for the checkout page. It should summarize what they are buying (the premium, unwatermarked jingle), the specific vibe of the lyrics, and the ROI it will bring to their business.
Inputs:

[Business Description]: {business_description}
[Jingle Lyrics]: {jingle_lyrics}

Now, generate the 10 emails and 10 payment page descriptions based on these exact instructions.
""".strip()
