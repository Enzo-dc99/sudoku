/* Moteur « Mot au front » : listes de mots, tirage sans répétition, détection de l'inclinaison. */

(() => {
  // Listes rangées par langue : pour en ajouter une, compléter words.xx de chaque thème.
  const DECKS = [
    { key: 'general', icon: '🎲', label: 'Général', words: { en: [
      'Umbrella', 'Toothbrush', 'Ladder', 'Vacuum cleaner', 'Alarm clock', 'Scissors', 'Washing machine', 'Candle', 'Backpack', 'Mirror',
      'Remote control', 'Hammer', 'Corkscrew', 'Sunglasses', 'Pillow', 'Wheelbarrow', 'Stapler', 'Hair dryer', 'Suitcase', 'Microphone',
      'Light bulb', 'Toilet paper', 'Binoculars', 'Frying pan', 'Key', 'Zipper', 'Calculator', 'Shower', 'Flashlight', 'Rocking chair',
      'Compass', 'Bathtub', 'Safety pin', 'Fire extinguisher', 'Doorbell', 'Paper clip', 'Telescope', 'Piggy bank', 'Tape measure', 'Mousetrap',
      'Rainbow', 'Wedding', 'Snowman', 'Homework', 'Robot', 'Time machine', 'Traffic jam', 'Treasure map', 'Tornado', 'Monday morning',
      'Passport', 'Fireworks', 'Skeleton', 'Hiccups', 'Shadow', 'Sunburn', 'Birthday party', 'Password', 'Tree house', 'Nightmare',
    ] } },
    { key: 'pop', icon: '🌟', label: 'Pop culture', words: { en: [
      'Barbie', 'Batman', 'Spider-Man', 'Super Mario', 'Pikachu', 'Harry Potter', 'Darth Vader', 'Kim Kardashian', 'Oprah Winfrey', 'SpongeBob SquarePants',
      'Homer Simpson', 'TikTok', 'Netflix', 'Minecraft', 'Fortnite', 'The Oscars', 'Hello Kitty', 'James Bond', 'Yoda', 'Shrek',
      'Wonder Woman', 'Dwayne Johnson', 'Leonardo DiCaprio', 'Marilyn Monroe', 'Cristiano Ronaldo', 'LeBron James', 'Serena Williams', 'Lionel Messi', 'Mr. Bean', 'Pac-Man',
      'Tetris', 'Lego', 'Rubik’s Cube', 'Instagram', 'Emoji', 'Selfie stick', 'Comic-Con', 'Starbucks', 'iPhone', 'Zendaya',
      'Tom Cruise', 'Wednesday Addams', 'Brad Pitt', 'Usain Bolt', 'Mickey Mouse', 'Scooby-Doo', 'YouTube', 'The Joker', 'Will Smith', 'Sonic the Hedgehog',
    ] } },
    { key: 'screen', icon: '🎬', label: 'Films et séries', words: { en: [
      'Titanic', 'Jurassic Park', 'The Lion King', 'Star Wars', 'Friends', 'Stranger Things', 'Game of Thrones', 'Breaking Bad', 'Finding Nemo', 'Frozen',
      'Avatar', 'The Matrix', 'Jaws', 'Ghostbusters', 'Toy Story', 'Rocky', 'Home Alone', 'Forrest Gump', 'E.T.', 'King Kong',
      'The Godfather', 'Back to the Future', 'Indiana Jones', 'Mission: Impossible', 'The Office', 'Squid Game', 'Money Heist', 'The Crown', 'Grey’s Anatomy', 'The Walking Dead',
      'Mary Poppins', 'Grease', 'Top Gun', 'Pirates of the Caribbean', 'Gladiator', 'Inception', 'Ratatouille', 'Kung Fu Panda', 'Mamma Mia!', 'Men in Black',
    ] } },
    { key: 'music', icon: '🎵', label: 'Musique', words: { en: [
      'Elvis Presley', 'The Beatles', 'Madonna', 'Queen', 'Adele', 'Bob Marley', 'Ed Sheeran', 'Justin Bieber', 'ABBA', 'Daft Punk',
      'Taylor Swift', 'Beyoncé', 'Lady Gaga', 'Michael Jackson', 'Rihanna', 'Bruno Mars', 'Eminem', 'Shakira', 'Billie Eilish', 'The Rolling Stones',
      'Electric guitar', 'Saxophone', 'Bagpipes', 'Harp', 'Accordion', 'Violin', 'Trumpet', 'Triangle', 'Harmonica', 'Piano',
      'Baby Shark', 'Macarena', 'Bohemian Rhapsody', 'Thriller', 'Jingle Bells', 'Opera', 'Heavy metal', 'Beatboxing', 'Vinyl record', 'Headphones',
    ] } },
    { key: 'actions', icon: '🎭', label: 'À mimer', mime: true, words: { en: [
      'Brushing your teeth', 'Swimming', 'Juggling', 'Taking a selfie', 'Riding a horse', 'Changing a diaper', 'Fishing', 'Ice skating', 'Sneezing', 'Climbing a ladder',
      'Playing the drums', 'Walking a dog', 'Threading a needle', 'Rowing a boat', 'Flying a kite', 'Sleepwalking', 'Ironing a shirt', 'Weightlifting', 'Blowing out candles', 'Eating spaghetti',
      'Directing traffic', 'Parallel parking', 'Tightrope walking', 'Milking a cow', 'Shaving', 'Bowling', 'Putting on makeup', 'Chopping wood', 'Opening an umbrella', 'Playing hide and seek',
      'Hula hooping', 'Painting a wall', 'Rock climbing', 'Catching a fly', 'Missing the bus', 'Arm wrestling', 'Tying shoelaces', 'Skydiving', 'Conducting an orchestra', 'Proposing',
    ] } },
    { key: 'animals', icon: '🦊', label: 'Animaux', words: { en: [
      'Elephant', 'Giraffe', 'Penguin', 'Kangaroo', 'Octopus', 'Flamingo', 'Hedgehog', 'Crocodile', 'Butterfly', 'Sloth',
      'Peacock', 'Dolphin', 'Squirrel', 'Gorilla', 'Scorpion', 'Camel', 'Owl', 'Shark', 'Rabbit', 'Tortoise',
      'Zebra', 'Hippopotamus', 'Bat', 'Lobster', 'Panda', 'Chameleon', 'Wolf', 'Rooster', 'Seahorse', 'Porcupine',
      'Snail', 'Rattlesnake', 'Polar bear', 'Jellyfish', 'Woodpecker', 'Goat', 'Mosquito', 'Beaver', 'Ostrich', 'Raccoon',
    ] } },
    { key: 'food', icon: '🍕', label: 'À table', words: { en: [
      'Pizza', 'Pancakes', 'Sushi', 'Popcorn', 'Pineapple', 'Hamburger', 'Croissant', 'Watermelon', 'Ice cream', 'Avocado',
      'Garlic', 'Lasagna', 'Chocolate', 'Burrito', 'Peanut butter', 'Fried egg', 'Lemonade', 'Broccoli', 'Cotton candy', 'Cheesecake',
      'Mushroom', 'Honey', 'Fondue', 'Mashed potatoes', 'Hot dog', 'Coconut', 'Onion', 'Milkshake', 'Oyster', 'Birthday cake',
      'Ketchup', 'Pretzel', 'Cinnamon', 'Soup', 'Strawberry', 'Bubble gum', 'Waffle', 'Chili pepper', 'Banana split', 'Toast',
    ] } },
    { key: 'jobs', icon: '👩‍🚒', label: 'Métiers', words: { en: [
      'Firefighter', 'Astronaut', 'Hairdresser', 'Plumber', 'Dentist', 'Magician', 'Pilot', 'Farmer', 'Detective', 'Lifeguard',
      'Butcher', 'Judge', 'Ballet dancer', 'Photographer', 'Surgeon', 'Mail carrier', 'Baker', 'Electrician', 'Librarian', 'Clown',
      'Bodyguard', 'Tattoo artist', 'Florist', 'Taxi driver', 'Archaeologist', 'Waiter', 'Referee', 'Beekeeper', 'Tailor', 'Carpenter',
      'Teacher', 'Fortune teller', 'Weather presenter', 'Sailor', 'Veterinarian', 'Stunt double', 'Babysitter', 'Lumberjack', 'Spy', 'Optician',
    ] } },
    { key: 'sports', icon: '⚽', label: 'Sports et loisirs', words: { en: [
      'Basketball', 'Surfing', 'Karate', 'Golf', 'Gymnastics', 'Chess', 'Boxing', 'Yoga', 'Archery', 'Snowboarding',
      'Table tennis', 'Rugby', 'Fencing', 'Karaoke', 'Knitting', 'Camping', 'Marathon', 'Pole vault', 'Darts', 'Skateboarding',
      'Water polo', 'Baseball', 'Gardening', 'Sumo wrestling', 'Scuba diving', 'Origami', 'Volleyball', 'Ice hockey', 'Synchronized swimming', 'Bungee jumping',
      'Tug of war', 'Birdwatching', 'Pottery', 'Relay race', 'Curling', 'Javelin', 'Salsa dancing', 'Trampoline', 'Billiards', 'Cheerleading',
    ] } },
    { key: 'places', icon: '🗼', label: 'Lieux', words: { en: [
      'Paris', 'Desert', 'Airport', 'Egypt', 'Supermarket', 'Volcano', 'New York', 'Library', 'Eiffel Tower', 'Haunted house',
      'Beach', 'Japan', 'Hospital', 'North Pole', 'Casino', 'Jungle', 'Venice', 'Elevator', 'Great Wall of China', 'Swimming pool',
      'Zoo', 'Brazil', 'Prison', 'Lighthouse', 'Campsite', 'Australia', 'Museum', 'The Moon', 'Farm', 'Gas station',
      'London', 'Castle', 'Movie theater', 'Niagara Falls', 'Submarine', 'Cemetery', 'Mexico', 'Amusement park', 'Pyramids', 'Dentist’s office',
    ] } },
    { key: 'characters', icon: '👑', label: 'Personnages', words: { en: [
      'Cleopatra', 'Sherlock Holmes', 'Santa Claus', 'Napoleon', 'Dracula', 'Robin Hood', 'Little Red Riding Hood', 'Albert Einstein', 'The Tooth Fairy', 'Zeus',
      'Joan of Arc', 'Frankenstein’s monster', 'Mozart', 'Cinderella', 'Leonardo da Vinci', 'A mermaid', 'King Arthur', 'The Easter Bunny', 'Shakespeare', 'A zombie',
      'Julius Caesar', 'Pinocchio', 'Marie Curie', 'A leprechaun', 'Medusa', 'Don Quixote', 'The Big Bad Wolf', 'Christopher Columbus', 'A vampire', 'Hercules',
      'Tutankhamun', 'Peter Pan', 'Cupid', 'Vincent van Gogh', 'The Three Musketeers', 'A werewolf', 'Aladdin', 'Beethoven', 'Goldilocks', 'The Mona Lisa',
    ] } },
  ];
  // mime : les autres joueurs miment sans parler ; ces mots restent donc hors du mélange
  const MIX = { key: 'mix', icon: '🔀', label: 'Tout mélanger' };
  const LANG = 'en';

  const getDeck = key => key === MIX.key ? MIX : DECKS.find(d => d.key === key);
  const wordsOf = (key, lang = LANG) =>
    key === MIX.key ? [...new Set(DECKS.filter(d => !d.mime).flatMap(d => d.words[lang]))] : getDeck(key).words[lang];

  function shuffle(list, rand = Math.random) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = (rand() * (i + 1)) | 0;
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* Ordre de passage : les mots jamais vus d'abord, puis les autres. */
  function drawOrder(words, seen, rand = Math.random) {
    const known = new Set(seen);
    return [
      ...shuffle(words.filter(w => !known.has(w)), rand),
      ...shuffle(words.filter(w => known.has(w)), rand),
    ];
  }

  /* Direction du haut dans le repère du téléphone, d'après deviceorientation (degrés).
     z : 1 = écran vers le ciel, -1 = écran vers le sol, 0 = téléphone vertical.
     x : signe du bord (droit ou gauche) qui est en haut quand le téléphone est couché. */
  function upVector(beta, gamma) {
    const b = beta * Math.PI / 180, g = gamma * Math.PI / 180;
    return { x: -Math.cos(b) * Math.sin(g), y: Math.sin(b), z: Math.cos(b) * Math.cos(g) };
  }

  /* Renvoie 'found' ou 'pass' une seule fois par geste : il faut redresser
     le téléphone avant que le geste suivant soit pris en compte. */
  const TILT = 0.65, UPRIGHT = 0.35;
  const isUpright = z => Math.abs(z) < UPRIGHT;
  function makeTiltDetector() {
    let armed = false;
    return z => {
      if (isUpright(z)) { armed = true; return null; }
      if (!armed || Math.abs(z) < TILT) return null;
      armed = false;
      return z < 0 ? 'found' : 'pass';
    };
  }

  const FrontEngine = { DECKS, MIX, LANG, getDeck, wordsOf, drawOrder, upVector, isUpright, makeTiltDetector };

  if (typeof self !== 'undefined') self.FrontEngine = FrontEngine;
  if (typeof module !== 'undefined' && module.exports) module.exports = FrontEngine;
})();
