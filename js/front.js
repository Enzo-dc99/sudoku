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
    ], fr: [
      'Parapluie', 'Brosse à dents', 'Échelle', 'Aspirateur', 'Réveil', 'Ciseaux', 'Machine à laver', 'Bougie', 'Sac à dos', 'Miroir',
      'Télécommande', 'Marteau', 'Tire-bouchon', 'Lunettes de soleil', 'Oreiller', 'Brouette', 'Agrafeuse', 'Sèche-cheveux', 'Valise', 'Micro',
      'Ampoule', 'Papier toilette', 'Jumelles', 'Poêle', 'Clé', 'Fermeture éclair', 'Calculatrice', 'Douche', 'Lampe de poche', 'Fauteuil à bascule',
      'Boussole', 'Baignoire', 'Extincteur', 'Sonnette', 'Trombone', 'Télescope', 'Tirelire', 'Tapis', 'Ascenseur', 'Boîte aux lettres',
      'Arc-en-ciel', 'Mariage', 'Bonhomme de neige', 'Devoirs', 'Robot', 'Machine à remonter le temps', 'Embouteillage', 'Carte au trésor', 'Tornade', 'Lundi matin',
      'Passeport', 'Feu d’artifice', 'Squelette', 'Hoquet', 'Ombre', 'Coup de soleil', 'Anniversaire', 'Mot de passe', 'Cabane', 'Cauchemar',
    ] } },
    { key: 'pop', icon: '🌟', label: 'Pop culture', words: { en: [
      'Barbie', 'Batman', 'Spider-Man', 'Super Mario', 'Pikachu', 'Harry Potter', 'Darth Vader', 'Kim Kardashian', 'Oprah Winfrey', 'SpongeBob SquarePants',
      'Homer Simpson', 'TikTok', 'Netflix', 'Minecraft', 'Fortnite', 'The Oscars', 'Hello Kitty', 'James Bond', 'Yoda', 'Shrek',
      'Wonder Woman', 'Dwayne Johnson', 'Leonardo DiCaprio', 'Marilyn Monroe', 'Cristiano Ronaldo', 'LeBron James', 'Serena Williams', 'Lionel Messi', 'Mr. Bean', 'Pac-Man',
      'Tetris', 'Lego', 'Rubik’s Cube', 'Instagram', 'Emoji', 'Selfie stick', 'Comic-Con', 'Starbucks', 'iPhone', 'Zendaya',
      'Tom Cruise', 'Wednesday Addams', 'Brad Pitt', 'Usain Bolt', 'Mickey Mouse', 'Scooby-Doo', 'YouTube', 'The Joker', 'Will Smith', 'Sonic the Hedgehog',
    ], fr: [
      'Barbie', 'Batman', 'Spider-Man', 'Super Mario', 'Pikachu', 'Harry Potter', 'Dark Vador', 'Kim Kardashian', 'Kylian Mbappé', 'Bob l’éponge',
      'Homer Simpson', 'TikTok', 'Netflix', 'Minecraft', 'Fortnite', 'Le Festival de Cannes', 'Hello Kitty', 'James Bond', 'Maître Yoda', 'Shrek',
      'Omar Sy', 'Zinédine Zidane', 'Leonardo DiCaprio', 'Marilyn Monroe', 'Cristiano Ronaldo', 'Antoine Dupont', 'Teddy Riner', 'Lionel Messi', 'Mr. Bean', 'Pac-Man',
      'Tetris', 'Lego', 'Le Rubik’s Cube', 'Instagram', 'Un émoji', 'Une perche à selfie', 'Astérix', 'Obélix', 'Tintin', 'Le Petit Prince',
      'Tom Cruise', 'Mercredi Addams', 'Brad Pitt', 'Gad Elmaleh', 'Mickey', 'Scooby-Doo', 'YouTube', 'Le Joker', 'Jamel Debbouze', 'Les Schtroumpfs',
    ] } },
    { key: 'screen', icon: '🎬', label: 'Films et séries', words: { en: [
      'Titanic', 'Jurassic Park', 'The Lion King', 'Star Wars', 'Friends', 'Stranger Things', 'Game of Thrones', 'Breaking Bad', 'Finding Nemo', 'Frozen',
      'Avatar', 'The Matrix', 'Jaws', 'Ghostbusters', 'Toy Story', 'Rocky', 'Home Alone', 'Forrest Gump', 'E.T.', 'King Kong',
      'The Godfather', 'Back to the Future', 'Indiana Jones', 'Mission: Impossible', 'The Office', 'Squid Game', 'Money Heist', 'The Crown', 'Grey’s Anatomy', 'The Walking Dead',
      'Mary Poppins', 'Grease', 'Top Gun', 'Pirates of the Caribbean', 'Gladiator', 'Inception', 'Ratatouille', 'Kung Fu Panda', 'Mamma Mia!', 'Men in Black',
    ], fr: [
      'Titanic', 'Jurassic Park', 'Le Roi lion', 'Star Wars', 'Friends', 'Stranger Things', 'Game of Thrones', 'Breaking Bad', 'Le Monde de Nemo', 'La Reine des neiges',
      'Avatar', 'Matrix', 'Les Dents de la mer', 'SOS Fantômes', 'Toy Story', 'Rocky', 'Maman, j’ai raté l’avion !', 'Forrest Gump', 'E.T.', 'King Kong',
      'Le Parrain', 'Retour vers le futur', 'Indiana Jones', 'Mission : Impossible', 'Squid Game', 'La Casa de papel', 'Lupin', 'Kaamelott', 'Intouchables', 'Bienvenue chez les Ch’tis',
      'Le Dîner de cons', 'Les Visiteurs', 'La Grande Vadrouille', 'Le Fabuleux Destin d’Amélie Poulain', 'Les Bronzés font du ski', 'OSS 117', 'Camping', 'Taxi', 'Le Père Noël est une ordure', 'Dix pour cent',
      'Mary Poppins', 'Pirates des Caraïbes', 'Gladiator', 'Ratatouille', 'Kung Fu Panda', 'Mamma Mia !', 'Men in Black', 'Plus belle la vie', 'Un gars, une fille', 'Les Choristes',
    ] } },
    { key: 'music', icon: '🎵', label: 'Musique', words: { en: [
      'Elvis Presley', 'The Beatles', 'Madonna', 'Queen', 'Adele', 'Bob Marley', 'Ed Sheeran', 'Justin Bieber', 'ABBA', 'Daft Punk',
      'Taylor Swift', 'Beyoncé', 'Lady Gaga', 'Michael Jackson', 'Rihanna', 'Bruno Mars', 'Eminem', 'Shakira', 'Billie Eilish', 'The Rolling Stones',
      'Electric guitar', 'Saxophone', 'Bagpipes', 'Harp', 'Accordion', 'Violin', 'Trumpet', 'Triangle', 'Harmonica', 'Piano',
      'Baby Shark', 'Macarena', 'Bohemian Rhapsody', 'Thriller', 'Jingle Bells', 'Opera', 'Heavy metal', 'Beatboxing', 'Vinyl record', 'Headphones',
    ], fr: [
      'Johnny Hallyday', 'Édith Piaf', 'Céline Dion', 'Stromae', 'Aya Nakamura', 'Daft Punk', 'Charles Aznavour', 'Claude François', 'Mylène Farmer', 'Angèle',
      'Jean-Jacques Goldman', 'Serge Gainsbourg', 'Dalida', 'Orelsan', 'Jul', 'Soprano', 'Vianney', 'David Guetta', 'Michel Sardou', 'Patrick Bruel',
      'Beyoncé', 'Michael Jackson', 'Madonna', 'Les Beatles', 'Elvis Presley', 'Lady Gaga', 'Rihanna', 'Shakira', 'Bob Marley', 'Taylor Swift',
      'Guitare électrique', 'Saxophone', 'Cornemuse', 'Harpe', 'Accordéon', 'Violon', 'Trompette', 'Triangle', 'Harmonica', 'Piano',
      'La Marseillaise', 'La Macarena', 'Alexandrie Alexandra', 'Les Lacs du Connemara', 'La Vie en rose', 'Petit Papa Noël', 'Opéra', 'Rap', 'Chorale', 'Vinyle',
    ] } },
    { key: 'actions', icon: '🎭', label: 'À mimer', mime: true, words: { en: [
      'Brushing your teeth', 'Swimming', 'Juggling', 'Taking a selfie', 'Riding a horse', 'Changing a diaper', 'Fishing', 'Ice skating', 'Sneezing', 'Climbing a ladder',
      'Playing the drums', 'Walking a dog', 'Threading a needle', 'Rowing a boat', 'Flying a kite', 'Sleepwalking', 'Ironing a shirt', 'Weightlifting', 'Blowing out candles', 'Eating spaghetti',
      'Directing traffic', 'Parallel parking', 'Tightrope walking', 'Milking a cow', 'Shaving', 'Bowling', 'Putting on makeup', 'Chopping wood', 'Opening an umbrella', 'Playing hide and seek',
      'Hula hooping', 'Painting a wall', 'Rock climbing', 'Catching a fly', 'Missing the bus', 'Arm wrestling', 'Tying shoelaces', 'Skydiving', 'Conducting an orchestra', 'Proposing',
    ], fr: [
      'Se brosser les dents', 'Nager', 'Jongler', 'Prendre un selfie', 'Monter à cheval', 'Changer une couche', 'Pêcher', 'Faire du patin à glace', 'Éternuer', 'Monter à une échelle',
      'Jouer de la batterie', 'Promener un chien', 'Enfiler une aiguille', 'Ramer', 'Faire voler un cerf-volant', 'Marcher en dormant', 'Repasser une chemise', 'Soulever des haltères', 'Souffler des bougies', 'Manger des spaghettis',
      'Faire la circulation', 'Faire un créneau', 'Marcher sur un fil', 'Traire une vache', 'Se raser', 'Jouer au bowling', 'Se maquiller', 'Couper du bois', 'Ouvrir un parapluie', 'Jouer à cache-cache',
      'Faire du hula hoop', 'Peindre un mur', 'Escalader une montagne', 'Attraper une mouche', 'Rater le bus', 'Faire un bras de fer', 'Faire ses lacets', 'Sauter en parachute', 'Diriger un orchestre', 'Demander en mariage',
      'Jouer à la pétanque', 'Éplucher un oignon', 'Faire une crêpe', 'Monter un meuble', 'Changer une roue', 'Se coincer le doigt', 'Marcher sur un Lego', 'Faire la bise', 'Passer l’aspirateur', 'Danser le tango',
    ] } },
    { key: 'animals', icon: '🦊', label: 'Animaux', words: { en: [
      'Elephant', 'Giraffe', 'Penguin', 'Kangaroo', 'Octopus', 'Flamingo', 'Hedgehog', 'Crocodile', 'Butterfly', 'Sloth',
      'Peacock', 'Dolphin', 'Squirrel', 'Gorilla', 'Scorpion', 'Camel', 'Owl', 'Shark', 'Rabbit', 'Tortoise',
      'Zebra', 'Hippopotamus', 'Bat', 'Lobster', 'Panda', 'Chameleon', 'Wolf', 'Rooster', 'Seahorse', 'Porcupine',
      'Snail', 'Rattlesnake', 'Polar bear', 'Jellyfish', 'Woodpecker', 'Goat', 'Mosquito', 'Beaver', 'Ostrich', 'Raccoon',
    ], fr: [
      'Éléphant', 'Girafe', 'Pingouin', 'Kangourou', 'Pieuvre', 'Flamant rose', 'Hérisson', 'Crocodile', 'Papillon', 'Paresseux',
      'Paon', 'Dauphin', 'Écureuil', 'Gorille', 'Scorpion', 'Chameau', 'Hibou', 'Requin', 'Lapin', 'Tortue',
      'Zèbre', 'Hippopotame', 'Chauve-souris', 'Homard', 'Panda', 'Caméléon', 'Loup', 'Coq', 'Hippocampe', 'Porc-épic',
      'Escargot', 'Serpent à sonnette', 'Ours polaire', 'Méduse', 'Pivert', 'Chèvre', 'Moustique', 'Castor', 'Autruche', 'Raton laveur',
      'Sanglier', 'Coccinelle', 'Taupe', 'Vache', 'Marmotte', 'Cigale', 'Grenouille', 'Canard', 'Âne', 'Renard',
    ] } },
    { key: 'food', icon: '🍕', label: 'À table', words: { en: [
      'Pizza', 'Pancakes', 'Sushi', 'Popcorn', 'Pineapple', 'Hamburger', 'Croissant', 'Watermelon', 'Ice cream', 'Avocado',
      'Garlic', 'Lasagna', 'Chocolate', 'Burrito', 'Peanut butter', 'Fried egg', 'Lemonade', 'Broccoli', 'Cotton candy', 'Cheesecake',
      'Mushroom', 'Honey', 'Fondue', 'Mashed potatoes', 'Hot dog', 'Coconut', 'Onion', 'Milkshake', 'Oyster', 'Birthday cake',
      'Ketchup', 'Pretzel', 'Cinnamon', 'Soup', 'Strawberry', 'Bubble gum', 'Waffle', 'Chili pepper', 'Banana split', 'Toast',
    ], fr: [
      'Pizza', 'Crêpe', 'Sushi', 'Pop-corn', 'Ananas', 'Hamburger', 'Croissant', 'Pastèque', 'Glace', 'Avocat',
      'Ail', 'Lasagnes', 'Chocolat', 'Raclette', 'Pâte à tartiner', 'Œuf au plat', 'Limonade', 'Brocoli', 'Barbe à papa', 'Tarte Tatin',
      'Champignon', 'Miel', 'Fondue', 'Purée', 'Hot-dog', 'Noix de coco', 'Oignon', 'Couscous', 'Huître', 'Gâteau d’anniversaire',
      'Ketchup', 'Baguette', 'Cannelle', 'Soupe', 'Fraise', 'Chewing-gum', 'Gaufre', 'Piment', 'Banane', 'Camembert',
      'Ratatouille', 'Choucroute', 'Macaron', 'Croque-monsieur', 'Quiche lorraine', 'Cassoulet', 'Moutarde', 'Cornichon', 'Éclair au café', 'Galette des rois',
    ] } },
    { key: 'jobs', icon: '👩‍🚒', label: 'Métiers', words: { en: [
      'Firefighter', 'Astronaut', 'Hairdresser', 'Plumber', 'Dentist', 'Magician', 'Pilot', 'Farmer', 'Detective', 'Lifeguard',
      'Butcher', 'Judge', 'Ballet dancer', 'Photographer', 'Surgeon', 'Mail carrier', 'Baker', 'Electrician', 'Librarian', 'Clown',
      'Bodyguard', 'Tattoo artist', 'Florist', 'Taxi driver', 'Archaeologist', 'Waiter', 'Referee', 'Beekeeper', 'Tailor', 'Carpenter',
      'Teacher', 'Fortune teller', 'Weather presenter', 'Sailor', 'Veterinarian', 'Stunt double', 'Babysitter', 'Lumberjack', 'Spy', 'Optician',
    ], fr: [
      'Pompier', 'Astronaute', 'Coiffeur', 'Plombier', 'Dentiste', 'Magicien', 'Pilote', 'Agriculteur', 'Détective', 'Maître-nageur',
      'Boucher', 'Juge', 'Danseuse étoile', 'Photographe', 'Chirurgien', 'Facteur', 'Boulanger', 'Électricien', 'Bibliothécaire', 'Clown',
      'Garde du corps', 'Tatoueur', 'Fleuriste', 'Chauffeur de taxi', 'Archéologue', 'Serveur', 'Arbitre', 'Apiculteur', 'Couturier', 'Menuisier',
      'Professeur', 'Voyante', 'Présentateur météo', 'Marin', 'Vétérinaire', 'Cascadeur', 'Baby-sitter', 'Bûcheron', 'Espion', 'Opticien',
      'Vigneron', 'Éboueur', 'Notaire', 'Policier', 'Président de la République', 'Infirmier', 'Maçon', 'Caissier', 'Contrôleur de train', 'Fromager',
    ] } },
    { key: 'sports', icon: '⚽', label: 'Sports et loisirs', words: { en: [
      'Basketball', 'Surfing', 'Karate', 'Golf', 'Gymnastics', 'Chess', 'Boxing', 'Yoga', 'Archery', 'Snowboarding',
      'Table tennis', 'Rugby', 'Fencing', 'Karaoke', 'Knitting', 'Camping', 'Marathon', 'Pole vault', 'Darts', 'Skateboarding',
      'Water polo', 'Baseball', 'Gardening', 'Sumo wrestling', 'Scuba diving', 'Origami', 'Volleyball', 'Ice hockey', 'Synchronized swimming', 'Bungee jumping',
      'Tug of war', 'Birdwatching', 'Pottery', 'Relay race', 'Curling', 'Javelin', 'Salsa dancing', 'Trampoline', 'Billiards', 'Cheerleading',
    ], fr: [
      'Basket', 'Surf', 'Karaté', 'Golf', 'Gymnastique', 'Échecs', 'Boxe', 'Yoga', 'Tir à l’arc', 'Snowboard',
      'Ping-pong', 'Rugby', 'Escrime', 'Karaoké', 'Tricot', 'Randonnée', 'Marathon', 'Saut à la perche', 'Fléchettes', 'Skateboard',
      'Water-polo', 'Judo', 'Jardinage', 'Sumo', 'Plongée', 'Origami', 'Volley', 'Hockey sur glace', 'Natation synchronisée', 'Saut à l’élastique',
      'Tir à la corde', 'Chasse aux champignons', 'Poterie', 'Course de relais', 'Curling', 'Javelot', 'Salsa', 'Trampoline', 'Billard', 'Pétanque',
      'Tour de France', 'Handball', 'Badminton', 'Belote', 'Mots croisés', 'Baby-foot', 'Équitation', 'Ski de fond', 'Parapente', 'Tennis',
    ] } },
    { key: 'places', icon: '🗼', label: 'Lieux', words: { en: [
      'Paris', 'Desert', 'Airport', 'Egypt', 'Supermarket', 'Volcano', 'New York', 'Library', 'Eiffel Tower', 'Haunted house',
      'Beach', 'Japan', 'Hospital', 'North Pole', 'Casino', 'Jungle', 'Venice', 'Elevator', 'Great Wall of China', 'Swimming pool',
      'Zoo', 'Brazil', 'Prison', 'Lighthouse', 'Campsite', 'Australia', 'Museum', 'The Moon', 'Farm', 'Gas station',
      'London', 'Castle', 'Movie theater', 'Niagara Falls', 'Submarine', 'Cemetery', 'Mexico', 'Amusement park', 'Pyramids', 'Dentist’s office',
    ], fr: [
      'Paris', 'Désert', 'Aéroport', 'Égypte', 'Supermarché', 'Volcan', 'New York', 'Bibliothèque', 'Tour Eiffel', 'Maison hantée',
      'Plage', 'Japon', 'Hôpital', 'Pôle Nord', 'Casino', 'Jungle', 'Venise', 'Grotte', 'Grande Muraille de Chine', 'Piscine',
      'Zoo', 'Brésil', 'Prison', 'Phare', 'Aire d’autoroute', 'Australie', 'Musée', 'La Lune', 'Ferme', 'Station-service',
      'Londres', 'Château', 'Cinéma', 'Mont-Saint-Michel', 'Sous-marin', 'Cimetière', 'Mexique', 'Parc d’attractions', 'Pyramides', 'Cabinet du dentiste',
      'Marseille', 'Bretagne', 'Mont Blanc', 'Boulangerie', 'Fête foraine', 'Corse', 'Château de Versailles', 'Salle de classe', 'Gare', 'Île déserte',
    ] } },
    { key: 'characters', icon: '👑', label: 'Personnages', words: { en: [
      'Cleopatra', 'Sherlock Holmes', 'Santa Claus', 'Napoleon', 'Dracula', 'Robin Hood', 'Little Red Riding Hood', 'Albert Einstein', 'The Tooth Fairy', 'Zeus',
      'Joan of Arc', 'Frankenstein’s monster', 'Mozart', 'Cinderella', 'Leonardo da Vinci', 'A mermaid', 'King Arthur', 'The Easter Bunny', 'Shakespeare', 'A zombie',
      'Julius Caesar', 'Pinocchio', 'Marie Curie', 'A leprechaun', 'Medusa', 'Don Quixote', 'The Big Bad Wolf', 'Christopher Columbus', 'A vampire', 'Hercules',
      'Tutankhamun', 'Peter Pan', 'Cupid', 'Vincent van Gogh', 'The Three Musketeers', 'A werewolf', 'Aladdin', 'Beethoven', 'Goldilocks', 'The Mona Lisa',
    ], fr: [
      'Cléopâtre', 'Sherlock Holmes', 'Le Père Noël', 'Napoléon', 'Dracula', 'Robin des Bois', 'Le Petit Chaperon rouge', 'Albert Einstein', 'La Petite Souris', 'Zeus',
      'Jeanne d’Arc', 'Le monstre de Frankenstein', 'Mozart', 'Cendrillon', 'Léonard de Vinci', 'Une sirène', 'Le roi Arthur', 'Molière', 'Victor Hugo', 'Un zombie',
      'Jules César', 'Pinocchio', 'Marie Curie', 'Un lutin', 'Méduse la Gorgone', 'Don Quichotte', 'Le Grand Méchant Loup', 'Christophe Colomb', 'Un vampire', 'Hercule',
      'Toutânkhamon', 'Peter Pan', 'Cupidon', 'Vincent van Gogh', 'Les Trois Mousquetaires', 'Un loup-garou', 'Aladdin', 'Beethoven', 'Boucle d’or', 'La Joconde',
      'Louis XIV', 'Vercingétorix', 'Charlemagne', 'Marie-Antoinette', 'Quasimodo', 'Arsène Lupin', 'Le Chat botté', 'La Belle au bois dormant', 'Le Petit Poucet', 'Barbe Bleue',
    ] } },
  ];
  // mime : les autres joueurs miment sans parler ; ces mots restent donc hors du mélange
  const MIX = { key: 'mix', icon: '🔀', label: 'Tout mélanger' };
  const LANGS = ['fr', 'en'];

  const getDeck = key => key === MIX.key ? MIX : DECKS.find(d => d.key === key);
  const wordsOf = (key, lang) =>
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

  const FrontEngine = { DECKS, MIX, LANGS, getDeck, wordsOf, drawOrder, upVector, isUpright, makeTiltDetector };

  if (typeof self !== 'undefined') self.FrontEngine = FrontEngine;
  if (typeof module !== 'undefined' && module.exports) module.exports = FrontEngine;
})();
