// The text of /privacy and /terms, shared by the pages and the post-build prerender.
// Keep it true: when a form, an outside service or an analytics tool is added or removed, update it here.
export const LEGAL = {
  '/privacy': {
    heading: 'Privacy policy',
    updated: '16 December 2026',
    intro: "This is my personal portfolio. It has no ads and no tracking cookies, and I don't sell anyone's data. Here is what the site handles and where it goes.",
    sections: [
      ['When you email me from the site', [
        'The contact form sends me your email address, your name if you give it, and your message. EmailJS delivers it to my inbox. I use it to reply to you.',
        'The WhatsApp and phone links open your own apps. Whatever you send there is covered by their policies.',
      ]],
      ['When you share your developer card', [
        'Sending your links emails me what you typed: your name, your email, your GitHub, LinkedIn and Instagram, and your idea.',
        'If you tick the box for the wall, your name, photo, links and a year of public GitHub activity are saved. They go public only after I approve them. The photo is stored on Cloudinary.',
        'Your email never appears on the wall. The database keeps only a scrambled code made from it, which is how the site knows that two cards belong to one person.',
        'You can remove your card with the button under the form, in the browser you made it with. If that browser is gone, email me and I will remove it.',
      ]],
      ['When you use the chat or Jarvis', [
        'Your messages go to Groq, whose AI models write the answers. They are saved in my database and may be copied to a private Discord channel so I can check and improve the answers. They are not linked to your name unless you write it, so please leave out anything private.',
        "If you talk to Jarvis, your browser turns your speech into text. Some browsers, Chrome included, do that on their maker's servers. I receive the text, not the recording.",
      ]],
      ['When you leave feedback', [
        'Ratings, written notes and voice notes are emailed to me. Voice notes are stored on Cloudinary. The quick reactions on pages are saved without your name or IP address.',
      ]],
      ['What happens on every visit', [
        'Vercel hosts the site and, like any host, handles your IP address and basic request details to deliver pages and stop abuse. My server also uses your IP address for a short time to limit repeated requests.',
        'The site asks which country you are in so it can show prices in the right currency. That answer is not saved.',
        'Fonts come from Google Fonts. Some project pages show other live websites or videos inside them, and those can load things from their own servers.',
      ]],
      ['What is kept in your browser', [
        'No tracking cookies are set. Your browser does remember a few settings for this site, such as dark mode, the kind of visitor you picked, your chat and your developer card. Clearing the site data in your browser removes them.',
      ]],
      ['How long I keep things, and how to get them removed', [
        'Messages, chats, feedback and cards stay until I delete them or you ask me to. Email me to see, correct or delete what I have about you.',
      ]],
      ['Changes', [
        'If the site starts handling something new, I will update this page and the date at the top.',
      ]],
    ],
  },
  '/terms': {
    heading: 'Terms of use',
    updated: '16 December 2026',
    intro: 'These are the rules for using this website. By using it, you agree to them. If we work together, our own written agreement covers that work.',
    sections: [
      ['What this site is', [
        'This is the portfolio of Ahmed Raza, a full stack developer in Karachi, Pakistan. It shows my work and lets you get in touch.',
      ]],
      ['Prices', [
        'The prices here are starting points, not final offers. The scope, price and dates of a project are agreed in writing before work begins.',
      ]],
      ['The AI chat and Jarvis', [
        'The answers are written by AI and can be wrong. Please check anything important with me directly. Nothing the AI says is a quote or a promise from me.',
      ]],
      ['What you send', [
        'Only send links, photos and text that are yours to share. You keep the rights to them. By putting a card on the wall, you let me show it on this site until you or I remove it.',
        'I can decline or remove any card, for example if it is fake, offensive or uses someone else’s photo.',
      ]],
      ['Fair use', [
        "Please don't attack the site, send spam, flood the forms or the chat with automated requests, or try to reach data that isn't yours.",
      ]],
      ['My work, and work by others', [
        'The design, text and videos on this site are mine unless stated otherwise. Project names, logos and screens belong to their owners. Code in my public GitHub repositories follows the licence in each repository.',
        'Links and live previews lead to websites that may be run by others. I am not responsible for what they show.',
      ]],
      ['No guarantee', [
        'I try to keep the site correct and online, but it is provided as it is. As far as the law allows, I am not liable for losses that come from using this website.',
      ]],
      ['Changes', [
        'I may update these terms. The date at the top shows when they last changed.',
      ]],
    ],
  },
};
