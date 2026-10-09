// Couple names are personalized. Dates, story, entourage, venues and photos remain sample content.
export const wedding = {
  bride: { firstName: "Beverly Ann", fullName: "Beverly Ann Alesna" },
  groom: { firstName: "Jorge Michael", fullName: "Jorge Michael Talavera" },
  initials: "B & J",
  heroImage: {
    src: "/images/couple.jpg",
    alt: "A bride and groom standing together with a bouquet in warm afternoon light",
  },
  date: "2027-02-20T15:00:00+08:00",
  endDate: "2027-02-20T22:00:00+08:00",
  timezone: "Asia/Manila",
  rsvpDeadline: "2027-02-01T23:59:59+08:00",
  location: "Tagaytay, Philippines",
  hashtag: "ForeverBeverlyAndJorge",
  ceremony: {
    time: "3:00 PM",
    name: "The Chapel on the Hill",
    address: "Don Bosco Batulao, Nasugbu, Batangas, Philippines",
    maps: "https://www.google.com/maps/search/?api=1&query=Chapel+on+the+Hill+Batulao",
    image: "/images/ceremony.jpg",
  },
  reception: {
    time: "5:30 PM",
    name: "The Secret Garden",
    address: "Alfonso, Cavite, near Tagaytay, Philippines",
    maps: "https://www.google.com/maps/search/?api=1&query=Secret+Garden+Alfonso+Cavite",
    image: "/images/reception.jpg",
  },
  story: [
    {
      title: "A little serendipity",
      label: "HOW WE MET",
      date: "September 2019",
      image: "/images/story.jpg",
      description:
        "A mutual friend, a little coffee shop, and a conversation neither of us wanted to end. We didn’t know it then, but an ordinary afternoon was the beginning of our favorite story.",
    },
    {
      title: "You felt like home",
      label: "OUR FIRST DATE",
      date: "October 2019",
      image: "/images/date.jpg",
      description:
        "We took the long way home, sharing dreams and laughing at the smallest things. Somewhere between sunset and the last cup of coffee, we knew this was something worth holding on to.",
    },
    {
      title: "A thousand times, yes",
      label: "THE PROPOSAL",
      date: "December 2025",
      image: "/images/proposal.jpg",
      description:
        "Beneath a sky turning gold, Jorge Michael asked one simple question. With happy tears and a heart already certain, Beverly Ann said yes—to every adventure, and to a lifetime together.",
    },
  ],
  entourage: [
    { role: "Parents of the Bride", names: ["Roberto & Elena Santos"] },
    { role: "Parents of the Groom", names: ["Eduardo & Patricia Reyes"] },
    {
      role: "Principal Sponsors",
      names: ["Antonio & Carmen Mendoza", "Miguel & Sofia Villanueva"],
    },
    {
      role: "Secondary Sponsors",
      names: ["Paolo & Andrea Cruz", "Gabriel & Lucia Torres"],
    },
    { role: "Maid of Honor", names: ["Sofia Santos"] },
    { role: "Best Man", names: ["Daniel Reyes"] },
    {
      role: "Bridesmaids",
      names: ["Camille Garcia", "Alyssa Mendoza", "Bianca Cruz"],
    },
    {
      role: "Groomsmen",
      names: ["Marco Garcia", "Nicolas Torres", "Luis Cruz"],
    },
    { role: "Flower Girls", names: ["Olivia Santos", "Amelia Reyes"] },
    { role: "Ring Bearer", names: ["Lucas Reyes"] },
  ],
  attire: {
    type: "Garden formal",
    ladies:
      "Flowing floor-length gowns or elegant midi dresses in our soft, romantic palette.",
    gentlemen:
      "A classic suit or a traditional barong, paired with tailored trousers.",
    note: "Our celebration includes garden paths; comfortable dress shoes are a lovely choice.",
  },
  palette: [
    { name: "Champagne", color: "#D4BE9A" },
    { name: "Sage", color: "#A6AD96" },
    { name: "Dusty rose", color: "#C8A59F" },
    { name: "Taupe", color: "#A99A8A" },
  ],
  gallery: [
    {
      src: "/images/couple.jpg",
      alt: "A quiet moment together in a sunlit garden",
    },
    {
      src: "/images/proposal.jpg",
      alt: "A romantic portrait in the countryside",
    },
    {
      src: "/images/flowers.jpg",
      alt: "Soft ivory flowers for a day to remember",
    },
    { src: "/images/story.jpg", alt: "Two hearts, one beautiful adventure" },
    {
      src: "/images/reception.jpg",
      alt: "An intimate celebration with candlelit details",
    },
  ],
  faq: [
    {
      question: "What should I wear?",
      answer:
        "Our dress code is garden formal. Think flowing gowns, elegant dresses, classic suits, or a barong. Champagne, sage, dusty rose, and taupe are our suggested colors.",
    },
    {
      question: "Can I bring a plus-one?",
      answer:
        "Please refer to the number of seats reserved on your personal invitation. Our intimate celebration has a thoughtfully planned guest list.",
    },
    {
      question: "Are children invited?",
      answer:
        "The guests included in your personal invitation are warmly welcome. Please reach out to us if you need to clarify arrangements for your family.",
    },
    {
      question: "Is parking available?",
      answer:
        "Parking arrangements are being finalized. Please contact our coordinator before the celebration for confirmed details.",
    },
    {
      question: "What time should I arrive?",
      answer:
        "We recommend arriving 30 minutes before our ceremony so you can settle in and enjoy the moment.",
    },
    {
      question: "When is the RSVP deadline?",
      answer:
        "Kindly respond by the date shown in the RSVP section, using your personal invitation link.",
    },
    {
      question: "Can I change my RSVP?",
      answer:
        "Of course. Open your personal invitation again to update your response before the RSVP deadline. After that, please contact us directly.",
    },
  ],
  contact: { name: "Our wedding coordinator", email: "celebrate@example.com" },
  gifts: {
    enabled: false,
    note: "Your presence is our greatest gift. If you wish to give a little something, a contribution toward our new beginning would be warmly appreciated.",
    cashInfo: "",
    qrImage: "",
  },
  music: { src: "/music/quiet-promise.wav", title: "A Quiet Promise" },
} as const;
export const dateLabel = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: wedding.timezone,
}).format(new Date(wedding.date));
export const deadlineLabel = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: wedding.timezone,
}).format(new Date(wedding.rsvpDeadline));
