from __future__ import annotations


def business_description_from_text_prompt(website_url: str, business_name: str, website_text: str) -> str:
    return f"""
Act as an expert business analyst. I will provide you with a business name, website link, and raw website text. Your task is to deeply analyze the text and write a detailed description explaining what type of website it is and the exact nature of the business it operates.

You must strictly follow these rules:
Format: Write in a continuous paragraph format only. Do NOT use any headings, subheadings, titles, or bullet points.
Length: The description must be exactly 10 to 15 lines long.
Company Name: You MUST clearly mention the name of the company/organization operating the business. If the text is unclear, use this business name hint: {business_name}
Exclude Platform: Do NOT mention the name of the brand, CMS, or e-commerce platform the website is built or operated on.
Exclude Location: Do NOT mention the physical location, city, country, or geographic origin of the company.
Language: The output must be strictly in English.
No Citations: Do NOT include in-text citations, reference numbers, links, or footnotes anywhere in the description.

Business Name: {business_name}
Website Link: {website_url}
Raw Website Text:
{website_text[:35000]}
""".strip()


def jingle_prompt(business_description: str, website_url: str, business_name: str) -> str:
    return f"""
Act as a World-Class Advertising Copywriter, Consumer Psychologist, and Master Jingle Creator.

I will provide you with a business description and a website link. Create an unforgettable, heart-winning brand jingle for this business.

Global jingle success principles:
1. Simplicity and brevity: everyday language, easy to pronounce, easy to sing.
2. Earworm rhythm: strong musical meter and rhythmic repetition.
3. Emotional anchor: connect the business to joy, trust, relief, excitement, comfort, or confidence.
4. Seamless brand integration: make the business name or core promise the climax.

Rules:
1. Analyze the business description and website link.
2. Create exactly 3 short jingle concept hooks:
   - Energetic & Catchy
   - Emotional & Trust-building
   - Rhythmic & Fun
3. Recommend Male Voice or Female Voice for each option and explain the vibe in one short sentence.
4. Automatically select the strongest option for commercial sales potential.
5. Create the final jingle lyrics under 700 characters.
6. Keep lyrics simple, catchy, brand-focused, and easy to sing.
7. Do not copy copyrighted melodies or famous jingles.
8. Output only valid JSON. Do not add markdown.

JSON schema:
{{
  "options": [
    {{"name": "Energetic & Catchy", "hook": "", "voice": "Male Voice or Female Voice", "why": ""}},
    {{"name": "Emotional & Trust-building", "hook": "", "voice": "Male Voice or Female Voice", "why": ""}},
    {{"name": "Rhythmic & Fun", "hook": "", "voice": "Male Voice or Female Voice", "why": ""}}
  ],
  "selected_option": "",
  "voice_type": "[Male Voice] or [Female Voice]",
  "vocal_style": "",
  "instrumental_genre_cues": "",
  "final_lyrics": "",
  "outro": "",
  "best_10_15_second_trim_section": ""
}}

Business Name: {business_name}
Business Description:
{business_description}

Website Link:
{website_url}
""".strip()


def sales_email_prompt(
    business_description: str,
    jingle_lyrics: str,
    business_name: str,
    payment_url: str,
) -> str:
    checkout_url = payment_url or "PAYMENT_URL_HERE"
    return f"""
Act as an elite B2B Sales Copywriter and Marketing Expert. I own an audio production company that creates custom commercial jingles for various businesses.

I will provide you with a Business Description and Jingle Lyrics I have created for them.
Your task is to write 10 unique variations of a cold/follow-up email tailored for this specific business, along with 10 corresponding payment page descriptions.

Strict email guidelines:
1. Language: US English, professional yet highly persuasive tone.
2. Each email body must be exactly 7 to 8 lines. Do not make it longer.
3. Start by explaining exactly how this custom jingle will make their brand highly memorable/popular and directly increase sales/profits.
4. Explicitly mention that their custom-produced jingle preview is attached to this email for them to listen to.
5. Include this opt-out line in every email: If this is not relevant, reply "remove" and I will not contact you again.
6. End every email with this CTA concept and include the URL: Click here to remove the watermark and get full commercial rights: {checkout_url}
7. Include a catchy subject line for each email.

Payment page description guidelines:
1. Write exactly 10 descriptions, one corresponding to each email.
2. Each description must be exactly 4 to 5 lines.
3. Summarize what they are buying: premium unwatermarked jingle, full commercial rights, specific vibe of lyrics, and ROI.

Output only valid JSON. Do not add markdown.

JSON schema:
{{
  "emails": [
    {{"subject": "", "body": "7 to 8 newline-separated lines"}}
  ],
  "payment_page_descriptions": [
    {{"description": "4 to 5 newline-separated lines"}}
  ]
}}

Business Name: {business_name}
Business Description:
{business_description}

Jingle Lyrics:
{jingle_lyrics}
""".strip()
