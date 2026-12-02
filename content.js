/* Add verified metadata and local artwork records here; do not infer missing history. */
window.ART_EXHIBITION = {
  modelUrl: "https://teachablemachine.withgoogle.com/models/8M2FwSkmn/",
  confidenceThreshold: 0.50,
  consecutivePredictions: 2,
  predictionIntervalMs: 100,
  categories: [
    { id: "happy", section: "Happiness", labels: ["Smile"], works: [
      { id: "mona-lisa", labels: ["Smile"], image: "public/artworks/happy/mona-lisa.webp", imageAlt: "The Mona Lisa", title: "Mona Lisa", artist: "Leonardo da Vinci", date: "c. 1503–1506", period: "[Historical period or movement]", description: "A seated woman turns toward the viewer, her hands folded and expression gently reserved against a hazy landscape.", connection: "Her subtle smile is paired with the model’s predicted Smile label." }
    ] },
    { id: "sad", section: "Sadness", labels: ["Sad", "Screaming"], works: [
      { id: "l-absinthe", labels: ["Sad"], image: "public/artworks/sad/l-absinthe.jpg", imageAlt: "L’Absinthe", title: "L’Absinthe", artist: "Edgar Degas", date: "1875–1876", period: "[Historical period or movement]", description: "A woman sits at a café table beside a man, looking down toward the glass before her.", connection: "Her withdrawn pose and distant gaze make a visual pairing with the model’s Sad label." },
      { id: "the-scream", labels: ["Screaming"], image: "public/artworks/sad/the-scream.jpg", imageAlt: "The Scream", title: "The Scream", artist: "Edvard Munch", date: "1893", period: "[Historical period or movement]", description: "A solitary figure clutches their face on a bridge beneath a turbulent, vividly colored sky.", connection: "The figure’s open-mouthed gesture visually echoes the Screaming label." }
    ] },
    { id: "angry", section: "Anger", labels: ["Blank Stare"], works: [
      { id: "american-gothic", labels: ["Blank Stare"], image: "public/artworks/angry/american-gothic.jpg", imageAlt: "American Gothic", title: "American Gothic", artist: "Grant Wood", date: "1930", period: "[Historical period or movement]", description: "A farmer and a woman stand rigidly before a Carpenter Gothic house; he holds a pitchfork.", connection: "Their direct, unsmiling expressions visually pair with the Blank Stare label." }
    ] },
    { id: "surprised", section: "Surprise", labels: ["Raised Arm"], works: [
      { id: "liberty-leading-the-people", labels: ["Raised Arm"], image: "public/artworks/surprised/liberty-leading-the-people.jpg", imageAlt: "Liberty Leading the People", title: "Liberty Leading the People", artist: "Eugène Delacroix", date: "1830", period: "[Historical period or movement]", description: "A woman bearing the tricolor flag leads a crowd over a barricade through a smoky battlefield.", connection: "The figure’s lifted arm and flag echo the model’s Raised Arm label." }
    ] },
    { id: "fearful", section: "Fear", labels: ["Mad lowered eyes"], works: [
      { id: "the-fallen-angel", labels: ["Mad lowered eyes"], image: "public/artworks/fearful/the-fallen-angel.jpg", imageAlt: "The Fallen Angel", title: "The Fallen Angel", artist: "Alexandre Cabanel", date: "1847", period: "[Historical period or movement]", description: "A muscular, winged figure sits in shadow, turning a tense gaze over one shoulder.", connection: "The lowered, intense gaze makes a visual association with the model’s Mad lowered eyes label." }
    ] },
    { id: "disgusted", section: "Disgust", labels: ["Rage"], works: [
      { id: "saturn-devouring-his-son", labels: ["Rage"], image: "public/artworks/disgusted/saturn-devouring-his-son.jpg", imageAlt: "Saturn Devouring His Son", title: "Saturn Devouring His Son", artist: "Francisco de Goya", date: "c. 1819–1823", period: "[Historical period or movement]", description: "A wide-eyed giant clutches a small figure against a dark, almost empty background.", connection: "The figure’s forceful pose and intense expression visually echo the Rage label." }
    ] }
  ]
};
