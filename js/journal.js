/*
 * The Kindness Journal: public articles. Body text is from the TLLC editorial collection (December 2026).
 * Editorial notes stay private and are not included. No publication dates until the site update goes live:
 * set `published` (YYYY-MM-DD) on real release.
 * Blocks: { h } subheading, { p } paragraph, { letter: [lines] } a sample card, { note } a boxed note.
 */
(function () {
  'use strict';
  var BY = 'The Little Letters Club';
  var ARTICLES = [
    {
      slug: 'meet-the-little-letters-club', title: 'Meet The Little Letters Club', cat: 'Announcements', minutes: 3, by: BY, published: '',
      excerpt: 'A little introduction to our world of letters, art, crafts and kindness, and an invitation to create something meaningful from wherever you are.',
      art: '/assets/9936c440719b8cdf201a3782b27dc388.png', tint: 'pink', type: 'Introduction',
      blocks: [
        { h: 'A little letter from us' },
        { p: 'It starts with something rather ordinary. A sheet of paper, a handful of colours, a little time set aside at the end of the day. Then someone picks up a pen, draws a flower in the corner and writes a few words that they hope will make another person\u2019s day a little brighter. That is the idea behind The Little Letters Club.' },
        { p: 'Founded in Singapore, TLLC is a youth-led creative volunteering initiative bringing people together through handwritten letters, handmade creations and thoughtful acts of kindness. We believe creative service should feel welcoming, even for someone who has never volunteered or considered themselves artistic. You do not need a perfect drawing, an impressive portfolio or a room full of expensive stationery to make something that matters.' },
        { p: 'Our first creative activity brought together a team of seven volunteers for squishy-making and letter-writing. It was a little beginning, and a reminder of how much we can learn when we make things together. We are now shaping our next chapter around creative contributions that people can make from wherever they are in the world.' },
        { h: 'Creativity, from anywhere' },
        { p: 'Our plans extend beyond letters. We are developing Little Things Studio for art, crafts, illustrations, posters and bookmarks, and The Little Library, a collaborative activity-book programme filled with original stories, puzzles and creative resources. Seasonal campaigns will give volunteers different themes to explore as opportunities become available. Across Generations will continue to focus on thoughtful connections between young people and seniors, with community partners guiding any in-person activities.' },
        { p: 'The way we work matters as much as the things we make. A creation should be appropriate for the person who may receive it. We will work with partners to understand what is wanted, review contributions carefully and protect the privacy of those involved. No recipient is expected to reply, share a personal story or participate in something they do not wish to do.' },
        { h: 'There is a little place here for you' },
        { p: 'Perhaps you like illustrating, designing digital stationery, writing stories or translating between languages. Perhaps you are simply curious and would like to learn something new. We hope our community will give you the space to contribute in a way that feels like you. Explore the programmes we are developing, and keep an eye out for approved opportunities as they open.' },
        { sign: 'Little creations. Lasting connections. With love, The Little Letters Club.' }
      ],
      cta: { label: 'Explore remote volunteering', href: '/remote/' }
    },
    {
      slug: 'five-thoughtful-ways-to-write-an-encouraging-card', title: 'Five Thoughtful Ways to Write an Encouraging Card', cat: 'Little Tutorials', minutes: 4, by: BY, published: '',
      excerpt: 'Not sure what to put on a card? Here are five gentle ways to find the words, without assuming anything about the person who will receive them.',
      art: '/assets/97a01464bd3805c12bf7c948ef1fcc7b.webp', tint: 'sky', type: 'Writing guide',
      blocks: [
        { h: 'You don\u2019t need perfect words' },
        { p: 'Writing to someone you have never met can feel a little unusual. What if you say the wrong thing? What if your message sounds too simple? The good news is that an encouraging card does not need to be profound. It can be thoughtful, brief and honest. A few lines, written with care, are already a lovely beginning.' },
        { h: '1. Begin with an easy, warm greeting' },
        { p: 'Try \u201cHello, friend!\u201d, \u201cA little hello from me\u201d or \u201cI hope this card finds you well.\u201d A neutral greeting gives the reader space to enjoy the message without assuming that you know their name, age, beliefs or circumstances. If a campaign specifies a greeting or language, follow that brief.' },
        { h: '2. Share a small moment of everyday joy' },
        { p: 'Instead of trying to write an inspirational speech, share something simple that made you smile. You might mention a patch of sunshine on the pavement, the sound of rain, a flower you spotted, or the lovely smell of a warm drink. These ordinary details give a card a sense of personality without asking the reader to disclose anything in return.' },
        { h: '3. Offer a gentle wish, not an instruction' },
        { p: 'Encouragement is best when it leaves room for the reader\u2019s own feelings. \u201cI hope today brings you a little moment of peace\u201d is different from \u201cYou must stay positive!\u201d Avoid promises such as \u201cEverything will be fine,\u201d or telling someone how to feel. We do not know what a stranger is experiencing. A kind wish can simply be a kind wish.' },
        { h: '4. Keep it easy to read' },
        { p: 'Use clear handwriting, comfortable spacing and high-contrast colours. Dark ink on light paper is often a good choice. A little illustration can sit in one corner, leaving plenty of room for the words. Choose language appropriate for the intended audience, and ask someone to read over the message if you are unsure about a translation.' },
        { h: '5. Close without expecting anything back' },
        { p: 'Try \u201cWith kind thoughts,\u201d \u201cWishing you a lovely little moment today,\u201d or \u201cFrom a friend at The Little Letters Club.\u201d Do not include your address, phone number, social-media handle, QR code or a request for a reply. A card is a gift that the recipient is free to enjoy, keep, pass on or simply set aside.' },
        { h: 'A little example' },
        { letter: ['Hello, friend!', 'I saw some tiny flowers growing beside the road today, and they reminded me that lovely things can sometimes appear in the smallest places. I hope you find something little to enjoy today, too. Sending you warm thoughts and a little sunshine.', 'With kindness, a friend at The Little Letters Club.'] },
        { note: 'Before submitting a card for a TLLC campaign, read the approved brief and check its content, size and language requirements. Our team will review contributions before they are used. You can practise with our digital stationery in the Little Letterbox, where drafts stay on your own device.' }
      ],
      cta: { label: 'Try the Little Letterbox', href: '/letterbox/' }
    },
    {
      slug: 'beginner-friendly-doodles-for-your-next-letter', title: 'Beginner-Friendly Doodles for Your Next Letter', cat: 'Little Tutorials', minutes: 4, by: BY, published: '',
      excerpt: 'Five easy little drawings to bring your handwritten cards, bookmarks and postcards to life, even if you are just beginning to draw.',
      art: '/assets/02dad43b245f8c1e4f58c07ea00fee7a.webp', tint: 'butter', type: 'Illustrated guide',
      blocks: [
        { h: 'Make your page feel a little more like you' },
        { p: 'A doodle can be as simple as a little flower beside your greeting. There is no need to cover the whole page in decorations or make every line perfectly even. Try a pencil first, then go over the lines with a dark pen once you are happy. Keep plenty of space for your message, especially if your artwork will be printed for someone else.' },
        { h: '1. A flower with five petals' },
        { p: 'Draw a small circle for the centre. Add five rounded loops around it, then a short curving stem and two leaves. You can change the shape of the petals, colour the centre yellow, or make a little group of three flowers. For a bookmark, let the stems follow the long edge so they do not crowd the words.' },
        { h: '2. A tiny sun' },
        { p: 'Draw a round circle, then six or eight short lines pointing outward. If you want a slightly softer look, make the rays uneven or alternate long and short strokes. A smiling sun is an optional detail. Repeated little suns can make a cheerful border on a postcard.' },
        { h: '3. A sealed envelope' },
        { p: 'Start with a small rectangle. Draw a V shape from its top corners towards the middle and two diagonal lines from the lower corners. Add a little heart where the flap meets the envelope. This is a lovely motif for a letter, a card or as a tiny signature at the bottom of your page.' },
        { h: '4. Leaves, stars and little hearts' },
        { p: 'Draw two curved lines that meet at a point to make a leaf. Turn several leaves in different directions around a short stem. For a star, try four short pointed lines that meet in a diamond-like shape; a heart can be two small curves joining into a point. Use one or two of these motifs rather than every decoration at once.' },
        { h: '5. A handmade border' },
        { p: 'Place a flower or heart in two corners, then connect them loosely with dots, dashes or a gently curving line. That is all you need for a little stationery frame. Leave generous margins so a printer can reproduce it without cutting off the design. Try a simple two-colour palette, such as pink and sage or butter yellow and blue.' },
        { h: 'A few small creative tips' },
        { p: 'Use your own drawings, or work from appropriately licensed references rather than copying a character or someone else\u2019s illustration. Make sure your text remains legible against the decorations. Avoid tiny detachable decorations or unsuitable craft materials for physical projects; each campaign will explain what its partner has approved. If you create a digital piece, save a clear file at the size requested in the brief.' },
        { p: 'And perhaps most importantly, allow the little imperfections to remain. They are part of the charm of making something by hand.' }
      ],
      cta: { label: 'Explore creative opportunities', href: '/campaigns/' }
    },
    {
      slug: 'behind-the-paper-how-a-collection-is-planned', title: 'Behind the Paper: How a Collection Is Planned', cat: 'From the Studio', minutes: 3, by: BY, published: '',
      excerpt: 'Before a letter reaches a community, there is a little more work behind the scenes. Here is the process we are building to make each collection thoughtful, appropriate and genuinely useful.',
      art: '/assets/654ee6a501965a87ff06ae83132fb3c5.webp', tint: 'sage', type: 'Process explainer',
      blocks: [
        { h: 'Kindness begins with listening' },
        { p: 'It is easy to dream up a beautiful collection of handmade things. We can imagine piles of colourful cards, illustrated bookmarks and little paper flowers. But before deciding what to create, we need to ask a more important question: what would be meaningful and appropriate for the people we hope to serve?' },
        { p: 'At TLLC, our approach is to start with the needs and preferences of the community. For a senior-focused collection, for instance, a partner might ask for larger lettering, simpler activities or messages in a particular language. A collection for children may need different reading levels, content guidance and materials. We want each project to be shaped by the people who know its intended audience.' },
        { h: 'From an idea to a creative brief' },
        { p: 'Once the audience and purpose are agreed upon, the team can turn the idea into a simple set of instructions. What should volunteers make? How large should it be? Are there particular themes, languages or formats to use? What should they avoid? The brief also needs to set the submission period, quantity and review capacity. These details help volunteers spend their time on creations that can actually be used.' },
        { p: 'Our remote-first approach allows volunteers to contribute wherever they are, through original digital files or clear scans of handwritten and handmade work. Local coordination of printing, assembly and physical delivery will depend on the collection and its partner. There is no need to send international parcels unless a specific arrangement has been confirmed.' },
        { h: 'Reviewing with care' },
        { p: 'After submission, a reviewer should check that each piece follows the brief, uses readable and respectful content, and is appropriate for its intended audience. Sometimes a volunteer may be invited to make a small revision. Artwork, messages and files must not include personal contact details or identifying information about recipients.' },
        { h: 'The journey doesn\u2019t end when the paper is finished' },
        { p: 'The last steps are organising approved creations, agreeing how they will be shared, and learning from the experience. Where a community partner is involved, we will rely on their agreed delivery process and any feedback they can appropriately share. Our aim is to record only verified contributions and outcomes, not assume that every submitted item reached someone.' },
        { p: 'A collection that is thoughtfully planned can be small and still matter. For us, the little work behind the paper is part of the kindness itself.' }
      ],
      cta: { label: 'Learn about our approach', href: '/about/' }
    },
    {
      slug: 'what-goes-into-a-partner-approved-care-package', title: 'What Goes Into a Partner-Approved Care Package?', cat: 'From the Studio', minutes: 3, by: BY, published: '',
      excerpt: 'A care package begins with understanding what a community actually needs. Explore the questions we ask before any handmade gift or activity kit is prepared.',
      art: '/assets/984f22d0486100b2f8a2783e635b8099.webp', tint: 'pink', type: 'General guide',
      blocks: [
        { h: 'Thoughtfulness is in the details' },
        { p: 'A care package is a lovely idea: a collection of small items intended to bring a little comfort or enjoyment. But a thoughtful package is not simply a bag filled with the things we personally find beautiful. It has to suit the people receiving it, the environment it will enter and the guidance of the organisation supporting them.' },
        { note: 'This guide explains how we approach planning a possible care package at TLLC. It is not a list of items approved by a particular partner, and it is not an invitation to collect or send materials yet. Each project will have its own confirmed requirements.' },
        { h: 'Start with the community' },
        { p: 'Before creating anything, we would ask the host about the interests and preferences of participants, how the items will be used, whether there are particular accessibility needs, and what the organisation can safely accept. We would also agree on the number of items, the delivery method and the timing, so volunteers know exactly what they are contributing to.' },
        { p: 'Depending on what is requested, possible additions might include a handwritten greeting, a printed original illustration, a bookmark, a simple colouring page or a paper activity. Some communities may welcome craft materials; others may prefer an activity that is ready to use. A partner is best placed to tell us which options are appropriate.' },
        { h: 'Consider practical requirements' },
        { p: 'Materials and packaging need to be checked against the host\u2019s instructions. Items that are fragranced, difficult to clean, food-based, sharp, easily detached or unsuitable for the intended audience may be excluded. Healthcare settings, in particular, may have additional restrictions. We would not independently decide what is safe for a patient or any particular individual.' },
        { p: 'For remote volunteers, a digital contribution is often the most straightforward approach. An original bookmark, card design or printable activity can be reviewed and compiled by the team rather than requiring anyone to buy materials or arrange international postage.' },
        { h: 'The final little checks' },
        { p: 'Ensure the work is readable, appropriate, original and free of personal contact information. Check that physical materials match the approved list and that the partner has agreed how they will be delivered. No recipient should be photographed, identified or asked to respond without appropriate permission.' },
        { p: 'A care package doesn\u2019t have to be elaborate. It simply needs to be made with the people who may receive it in mind. We hope to share collection-specific guidance as partner-approved projects are confirmed.' }
      ],
      cta: { label: 'Discover partnership opportunities', href: '/collaborate/' }
    },
    {
      slug: 'your-first-creative-volunteering-session', title: 'Your First Creative Volunteering Session: What to Expect', cat: 'Community Notes', minutes: 3, by: BY, published: '',
      excerpt: 'A friendly guide to beginning creative volunteering, from choosing your first remote project to taking part in a supervised community session when one is available.',
      art: '/assets/8066424e679a414ef1e58b794297ca43.webp', tint: 'lav', type: 'Volunteer guide',
      blocks: [
        { h: 'A first little step' },
        { p: 'Joining a new volunteer community can feel exciting, but also a little intimidating. You may wonder whether you are creative enough, what you need to prepare or how much time you should commit. At TLLC, we want to make the first step clear and welcoming. You are not expected to know everything on your first day.' },
        { h: 'Choose your contribution' },
        { p: 'Remote creative projects are the main direction we are developing. When an approved campaign opens, start by reading its brief and choosing something that suits your interests and available time. You might choose to write a letter, design a bookmark, illustrate a postcard, create a simple activity page or translate an assigned piece. You can work independently from wherever you are. Some larger projects may bring a small group of volunteers together.' },
        { p: 'Check the deadline, file format, size, language and eligibility requirements before starting. If you are unsure, ask the team\u2019s designated contact instead of guessing. You don\u2019t need to buy special materials for a digital contribution.' },
        { h: 'Make, submit and learn' },
        { p: 'Give yourself enough time to create something you are comfortable sharing. Before submitting, read the brief once more: is your work original, readable, respectful and suitable for the intended audience? Leave personal contact details out of your creation. Once the approved submission route is open, send your work through that route and record the actual time spent. A reviewer will consider the contribution against the project guidelines and may ask for a revision.' },
        { p: 'Service time will be recognised only when it is verified under the programme\u2019s approved process. Gallery publication and public credit are separate choices. You should never need to post personal submission details in a public chat.' },
        { h: 'If you choose an in-person activity' },
        { p: 'Local supervised sessions will depend on the community partner and confirmed logistics. When one is available, the coordinator will explain the meeting time, location, age requirements, expected tasks, access needs and materials before you attend. A typical session may include a short briefing, making or supporting creative activities, tidying up and a little reflection. Follow the host\u2019s guidance, respect people\u2019s choices, and never arrange direct contact with recipients independently.' },
        { p: 'For either pathway, reliability and consideration matter more than professional artistic skill. Take a little time, ask questions, and enjoy learning something new. Small beginnings are welcome here.' }
      ],
      cta: { label: 'Explore how to volunteer', href: '/volunteer/' }
    }
  ];

  // The original essay keeps its own page (/article/).
  var FEATURED = {
    title: 'Why We Believe Little Things Matter', cat: 'Community Notes', minutes: 3, href: '/article/',
    excerpt: 'There is something wonderfully ordinary about a handwritten letter. A pen rests on a sheet of paper, someone searches for the right words, and for a few minutes their attention belongs entirely to another person.'
  };
  // Reserved for genuine, consented reflections. Not an article until real volunteers share them.
  var TEASER = {
    title: 'Postcards From Our Community', cat: 'The Letterbox', status: 'Coming later',
    excerpt: 'Postcards From Our Community will be a little space for the voices of our creators, the lessons learned along the way and the ordinary moments that make volunteering meaningful. We\u2019ll share real reflections when contributors have chosen to share them.'
  };

  function href(slug) { return (typeof window !== 'undefined' && window.TLLC) ? '/journal/' + slug + '/' : 'JournalArticle.dc.html#' + slug; }
  window.TLLC_JOURNAL = { ARTICLES: ARTICLES, FEATURED: FEATURED, TEASER: TEASER, href: href };
})();
