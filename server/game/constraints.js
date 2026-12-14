const SABOTEUR_CONSTRAINTS = [
  {
    id: 'time_ref',
    instruction: 'Naturally include a time of day or day of the week (e.g. midnight, Tuesday, 3am).',
    clue: 'Intel Leak: One answer seems quietly tied to a moment or routine.',
    botSamples: [
      'I fixed it at 2am and immediately forgot how.',
      'Monday mornings should honestly be illegal.',
      'Everything works fine until Friday right before closing.'
    ]
  },
  {
    id: 'number_word',
    instruction: 'Include a number (either digits like 42 or a word like two or zero).',
    clue: 'Intel Leak: The Saboteur slipped an exactness or scale into their excuse.',
    botSamples: [
      'I tried three times and quietly walked away.',
      'Give me zero responsibility and a full refund.',
      '99 problems and every single one is a typo.'
    ]
  },
  {
    id: 'location',
    instruction: 'Mention a place or room naturally (e.g. kitchen, campus, Mars, library).',
    clue: 'Intel Leak: One reply feels anchored to a specific backdrop.',
    botSamples: [
      'Left my last brain cell somewhere in the library.',
      'Moved to a quiet cabin in the woods to avoid this.',
      'Even on Mars the Wi-Fi would probably be faster.'
    ]
  },
  {
    id: 'ing_verb',
    instruction: 'Include an action word ending in "-ing" (e.g. running, pretending, hiding).',
    clue: 'Intel Leak: Notice which response leans on motion or something still unfolding.',
    botSamples: [
      'Just smiling and nodding until someone else fixes it.',
      'Pretending to read the instructions works every time.',
      'Currently hiding behind my laptop screen.'
    ]
  },
  {
    id: 'food_drink',
    instruction: 'Casually mention any food or drink (e.g. coffee, pizza, bagel, tea).',
    clue: 'Intel Leak: A small everyday indulgence wandered into one player’s answer.',
    botSamples: [
      'Fueled purely by iced coffee and poor decisions.',
      'Bribed the entire group with lukewarm pizza.',
      'My emotional support bagel is carrying me today.'
    ]
  },
  {
    id: 'question_tone',
    instruction: 'Phrase part of your answer as a question (include a "?").',
    clue: 'Intel Leak: One player sounds less certain than the rest.',
    botSamples: [
      'Wait, was I supposed to test that first?',
      'Who approved this and why do they hate us?',
      'Does ignoring the error message count as fixing it?'
    ]
  },
  {
    id: 'two_part',
    instruction: 'Include a comma (",") separating two thoughts in your answer.',
    clue: 'Intel Leak: Pay attention to rhythm—one answer pauses cleanly mid-thought.',
    botSamples: [
      'Looked fine on paper, exploded immediately in real life.',
      'Tried my best, somehow made it twice as bad.',
      'No regrets, just mild panic.'
    ]
  },
  {
    id: 'short_punch',
    instruction: 'Keep your entire answer to 5 words or fewer.',
    clue: 'Intel Leak: Someone said noticeably less than everyone else could have.',
    botSamples: [
      'Blame the intern.',
      'Nothing to see here.',
      'It worked yesterday.'
    ]
  },
  {
    id: 'color_ref',
    instruction: 'Naturally include a specific color (e.g. red, neon, blue, gold).',
    clue: 'Intel Leak: There is a subtle visual detail painted into one submission.',
    botSamples: [
      'A tiny red warning LED was all it took.',
      'Nobody questioned why the whole screen turned bright green.',
      'It looked sleek in matte black until the smoke came out.'
    ]
  },
  {
    id: 'animal_ref',
    instruction: 'Work an animal or creature into your answer (e.g. cat, raccoon, pigeon).',
    clue: 'Intel Leak: Something untamed or alive crossed the Saboteur’s mind.',
    botSamples: [
      'A feral raccoon could have managed that rollout better.',
      'Everyone scattered like startled pigeons when the bell rang.',
      'My cat walked across the keyboard and actually improved it.'
    ]
  },
  {
    id: 'tech_device',
    instruction: 'Mention a piece of hardware or gadget (e.g. router, toaster, earbuds).',
    clue: 'Intel Leak: Something plugged-in or mechanical took part of the blame.',
    botSamples: [
      'Unplugging the router solved half of it and broke the rest.',
      'Even my cheap wireless earbuds refused to connect to this.',
      'The office printer jammed out of pure spite.'
    ]
  },
  {
    id: 'weather_nature',
    instruction: 'Include a weather or nature word (e.g. rain, fog, thunder, wind).',
    clue: 'Intel Leak: One answer carries a trace of the atmosphere outside.',
    botSamples: [
      'Everything went sideways the second the afternoon rain started.',
      'Walking into that room felt like stepping into heavy fog.',
      'One gust of wind knocked the whole plan off the table.'
    ]
  },
  {
    id: 'role_person',
    instruction: 'Reference a specific job or role (e.g. intern, boss, neighbor, barista).',
    clue: 'Intel Leak: Watch for who drags an outside title or stranger into the story.',
    botSamples: [
      'Even the night janitor knew better than to touch that switch.',
      'I let the new intern take the first swing at it.',
      'My barista looked less confused than the project lead.'
    ]
  },
  {
    id: 'alliteration',
    instruction: 'Use at least two consecutive words starting with the same letter.',
    clue: 'Intel Leak: Read the replies aloud in your head—one has an accidental cadence.',
    botSamples: [
      'Pure panic preceded the quiet pause.',
      'Big budgets rarely beat basic common sense.',
      'Sudden silence spread across the whole room.'
    ]
  },
  {
    id: 'past_tense_story',
    instruction: 'Start your answer with a personal past-tense action ("I ...ed" or "We ...ed").',
    clue: 'Intel Leak: One submission sounds more like a confession of what already happened.',
    botSamples: [
      'I trusted the defaults and immediately regretted it.',
      'We ignored the weird clicking noise for three whole days.',
      'I clicked confirm before finishing the first sentence.'
    ]
  },
  {
    id: 'exclamation_urgency',
    instruction: 'End your answer with an exclamation mark (!) for emphasis.',
    clue: 'Intel Leak: One player’s delivery carries a sharper edge at the finish.',
    botSamples: [
      'Nobody told me the spare battery was decorative!',
      'At least the fire alarm stayed quiet this time!',
      'That should definitely not be smoking!'
    ]
  },
  {
    id: 'cost_money',
    instruction: 'Mention money, a price, or a cost (e.g. $5, budget, pricey, free).',
    clue: 'Intel Leak: Somebody quietly weighed what things are worth.',
    botSamples: [
      'Paying extra for the fast version somehow made it slower.',
      'You cannot expect luxury results on a zero-dollar budget.',
      'Five bucks says nobody checks the backup.'
    ]
  },
  {
    id: 'body_part',
    instruction: 'Include a body part naturally (e.g. eyes, hands, knee, ears).',
    clue: 'Intel Leak: Look for a surprisingly personal, human detail in the wording.',
    botSamples: [
      'Closed my eyes, pressed enter, and hoped for good news.',
      'My hands were full so I used my elbow instead.',
      'Everyone kept one eye on the door just in case.'
    ]
  },
  {
    id: 'clothing_wear',
    instruction: 'Mention an item of clothing or accessory (e.g. hoodie, boots, glasses).',
    clue: 'Intel Leak: A minor detail about appearance slipped into the mix.',
    botSamples: [
      'Put on sunglasses indoors so nobody could see the panic.',
      'Showing up in mismatched socks was the least of the problems.',
      'Tucked the receipt in my jacket pocket and walked away.'
    ]
  },
  {
    id: 'sound_noise',
    instruction: 'Describe a sound or noise (e.g. beep, whisper, rattle, buzz).',
    clue: 'Intel Leak: One submission lingers on something sensory rather than visual.',
    botSamples: [
      'It gave one sad little beep before shutting down forever.',
      'A faint rattling noise from the vent explained everything.',
      'Only a low buzz remained after the lights flickered.'
    ]
  },
  {
    id: 'sleep_fatigue',
    instruction: 'Reference sleep, tiredness, or dreams (e.g. nap, yawn, wide awake).',
    clue: 'Intel Leak: Low energy or late-night haze hangs over one reply.',
    botSamples: [
      'A twenty-minute power nap solved more than the meeting did.',
      'Running on pure willpower and zero sleep makes anything seem smart.',
      'Honestly felt like a fever dream from start to finish.'
    ]
  },
  {
    id: 'transit_vehicle',
    instruction: 'Mention travel, transit, or a vehicle (e.g. bus, bike, subway, traffic).',
    clue: 'Intel Leak: One player framed the chaos around getting somewhere.',
    botSamples: [
      'Stuck in traffic watching everyone else argue in the chat.',
      'Missed the last train trying to wrap that up neatly.',
      'It handled like a shopping cart with one square wheel.'
    ]
  },
  {
    id: 'superlative_est',
    instruction: 'Use an "-est" superlative word (e.g. worst, fastest, weirdest, loudest).',
    clue: 'Intel Leak: Someone framed their point at the far end of the spectrum.',
    botSamples: [
      'Easily the strangest shortcut anyone has ever defended.',
      'That was the slowest progress bar in recorded history.',
      'Picked the safest option and still ended up lost.'
    ]
  },
  {
    id: 'parenthetical_aside',
    instruction: 'Include a short side note inside parentheses (like this).',
    clue: 'Intel Leak: One answer hides a quiet second opinion inside itself.',
    botSamples: [
      'Everything went smoothly (if you skip the middle part).',
      'We followed every rule (except the annoying ones).',
      'It is completely fixed now (until someone opens it).'
    ]
  },
  {
    id: 'hyphenated_phrase',
    instruction: 'Use at least one hyphenated compound word (e.g. half-baked, last-minute).',
    clue: 'Intel Leak: Look closely at how one player joined ideas seamlessly.',
    botSamples: [
      'A last-minute tweak turned a minor glitch into art.',
      'Built on pure duct-tape engineering and optimism.',
      'Nobody likes a half-finished plan on a tight schedule.'
    ]
  },
  {
    id: 'emotion_feeling',
    instruction: 'Name a clear emotion or mood (e.g. calm, panicked, proud, awkward).',
    clue: 'Intel Leak: One answer lets a personal reaction peek through the deadpan.',
    botSamples: [
      'Felt weirdly proud even though nothing actually worked.',
      'The silence afterward was deep, awkward, and unforgettable.',
      'Kept smiling calmly while everything quietly fell apart.'
    ]
  },
  {
    id: 'plural_team_we',
    instruction: 'Speak as a group using "we", "us", or "our" instead of "I".',
    clue: 'Intel Leak: Notice who refuses to take the fall alone.',
    botSamples: [
      'We all agreed never to speak of this again.',
      'Our standards dropped steadily after the first setback.',
      'Nobody warned us that the button was permanent.'
    ]
  },
  {
    id: 'imperative_command',
    instruction: 'Write your answer as direct advice starting with a verb (e.g. "Never...", "Always...", "Hide...").',
    clue: 'Intel Leak: Rather than an excuse, one submission reads like a directive.',
    botSamples: [
      'Blame the default settings and walk out briskly.',
      'Always keep a spare excuse ready before testing anything.',
      'Never ask a question if you already dislike the answer.'
    ]
  },
  {
    id: 'quoted_words',
    instruction: 'Put one word or short phrase in quotation marks.',
    clue: 'Intel Leak: One player sounds slightly sarcastic about someone else’s phrasing.',
    botSamples: [
      'Called it a "temporary workaround" three winters ago.',
      'The manual described this step as "mostly harmless."',
      'Assured everyone it was "officially tested" before leaving.'
    ]
  }
];

function escapeRegex(word) {
  return word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildWordSetRegex(words, allowPluralSuffix = false) {
  const parts = words.map((w) => {
    const escaped = escapeRegex(w);
    return allowPluralSuffix && !w.includes(' ') && !w.endsWith('s') ? `${escaped}(?:es|s)?` : escaped;
  });
  return new RegExp(`\\b(?:${parts.join('|')})\\b`, 'i');
}

const NON_ACTION_ING_WORDS = new Set([
  'thing',
  'things',
  'king',
  'ring',
  'wing',
  'sing',
  'bring',
  'sting',
  'swing',
  'cling',
  'fling',
  'sling',
  'spring',
  'string',
  'nothing',
  'something',
  'everything',
  'anything',
  'morning',
  'evening',
  'during',
  'ceiling'
]);

const NON_SUPERLATIVE_EST_WORDS = new Set([
  'test',
  'rest',
  'west',
  'nest',
  'pest',
  'vest',
  'chest',
  'guest',
  'fest',
  'jest',
  'zest',
  'crest',
  'quest',
  'interest',
  'forest',
  'honest',
  'modest',
  'request',
  'suggest',
  'contest',
  'protest',
  'manifest',
  'arrest',
  'invest',
  'digest',
  'harvest',
  'earnest',
  'tempest',
  'detest',
  'attest',
  'conquest'
]);

const TIME_REGEX =
  /\b(?:\d{1,2}\s*(?:am|pm|a\.m\.|p\.m\.|o['’]?clock)|\d{1,2}:\d{2}|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun|morning|mornings|afternoon|afternoons|evening|evenings|night|nights|midnight|noon|midday|lunchtime|bedtime|dawn|dusk|sunrise|sunset|twilight|today|tonight|yesterday|tomorrow|weekend|weekends|weekday|weekdays|daytime|nighttime|overnight)\b/i;

const NUMBER_WORD_REGEX =
  /\d|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|trillion|dozen|couple|single|double|triple|once|twice|thrice|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|half|quarter)\b/i;

const LOCATION_REGEX = buildWordSetRegex([
  'kitchen', 'bedroom', 'bathroom', 'hallway', 'basement', 'attic', 'garage', 'lobby', 'office',
  'cubicle', 'classroom', 'auditorium', 'library', 'cafeteria', 'dining hall', 'dorm', 'apartment',
  'house', 'home', 'porch', 'patio', 'balcony', 'backyard', 'roof', 'rooftop', 'elevator',
  'stairwell', 'stairs', 'parking lot', 'campus', 'school', 'university', 'college', 'gym',
  'stadium', 'arena', 'theater', 'theatre', 'cinema', 'museum', 'cafe', 'coffee shop', 'restaurant',
  'diner', 'bakery', 'bar', 'pub', 'club', 'mall', 'store', 'shop', 'supermarket', 'grocery',
  'pharmacy', 'bank', 'airport', 'station', 'subway', 'hospital', 'clinic', 'hotel', 'motel',
  'resort', 'beach', 'coast', 'ocean', 'sea', 'lake', 'river', 'mountain', 'forest', 'woods',
  'jungle', 'desert', 'island', 'park', 'garden', 'zoo', 'farm', 'barn', 'cabin', 'tent', 'cave',
  'castle', 'dungeon', 'tower', 'lab', 'laboratory', 'studio', 'warehouse', 'factory', 'hangar',
  'bunker', 'vault', 'alley', 'street', 'avenue', 'highway', 'bridge', 'tunnel', 'city', 'town',
  'village', 'suburb', 'downtown', 'uptown', 'country', 'earth', 'moon', 'mars', 'venus',
  'jupiter', 'saturn', 'space', 'orbit', 'room', 'closet', 'pantry', 'laundry', 'lounge',
  'canteen', 'courtyard', 'plaza', 'arcade', 'casino', 'courthouse', 'prison', 'jail', 'embassy',
  'church', 'temple', 'tokyo', 'paris', 'london', 'new york', 'foyer', 'basement'
], true);

const FOOD_DRINK_REGEX = buildWordSetRegex([
  'coffee', 'espresso', 'latte', 'cappuccino', 'matcha', 'tea', 'boba', 'soda', 'cola', 'pop',
  'juice', 'lemonade', 'smoothie', 'milkshake', 'water', 'milk', 'beer', 'wine', 'cocktail',
  'whiskey', 'vodka', 'tequila', 'champagne', 'cider', 'cocoa', 'pizza', 'burger', 'cheeseburger',
  'fries', 'sandwich', 'sub', 'wrap', 'taco', 'burrito', 'quesadilla', 'nachos', 'salsa',
  'guacamole', 'sushi', 'ramen', 'noodle', 'pasta', 'spaghetti', 'lasagna', 'mac', 'cheese',
  'bagel', 'toast', 'bread', 'croissant', 'muffin', 'donut', 'doughnut', 'pancake', 'waffle',
  'cereal', 'oatmeal', 'egg', 'bacon', 'sausage', 'steak', 'chicken', 'nugget', 'wing', 'turkey',
  'ham', 'pork', 'beef', 'fish', 'salmon', 'tuna', 'shrimp', 'lobster', 'crab', 'rice', 'bean',
  'soup', 'chili', 'salad', 'fruit', 'apple', 'banana', 'orange', 'grape', 'strawberry',
  'blueberry', 'berry', 'mango', 'pineapple', 'watermelon', 'peach', 'pear', 'lemon', 'lime',
  'avocado', 'tomato', 'potato', 'chip', 'popcorn', 'pretzel', 'cracker', 'peanut', 'almond',
  'nut', 'cookie', 'cake', 'cupcake', 'pie', 'brownie', 'ice cream', 'gelato', 'chocolate',
  'candy', 'gummy', 'caramel', 'honey', 'sugar', 'butter', 'jam', 'yogurt', 'pickle', 'hot dog',
  'kebab', 'curry', 'dumpling', 'pho', 'kimchi', 'tofu', 'snack', 'lunch', 'breakfast', 'dinner',
  'dessert', 'appetizer', 'drink', 'food', 'meal'
], true);

const COLOR_REGEX = buildWordSetRegex([
  'red', 'crimson', 'scarlet', 'maroon', 'ruby', 'pink', 'magenta', 'rose', 'coral', 'orange',
  'amber', 'tangerine', 'peach', 'yellow', 'gold', 'golden', 'lemon', 'mustard', 'green', 'lime',
  'emerald', 'olive', 'mint', 'sage', 'teal', 'cyan', 'turquoise', 'aqua', 'blue', 'navy',
  'cobalt', 'indigo', 'sapphire', 'purple', 'violet', 'lavender', 'plum', 'lilac', 'brown', 'tan',
  'beige', 'khaki', 'caramel', 'bronze', 'copper', 'black', 'charcoal', 'ebony', 'jet', 'white',
  'ivory', 'cream', 'snow', 'gray', 'grey', 'silver', 'slate', 'neon', 'pastel', 'rainbow'
], false);

const ANIMAL_REGEX = buildWordSetRegex([
  'cat', 'kitten', 'kitty', 'dog', 'puppy', 'hound', 'wolf', 'fox', 'coyote', 'bear', 'panda',
  'koala', 'raccoon', 'skunk', 'badger', 'otter', 'beaver', 'squirrel', 'chipmunk', 'rat',
  'mouse', 'mice', 'hamster', 'guinea pig', 'rabbit', 'bunny', 'hare', 'deer', 'moose', 'elk',
  'horse', 'pony', 'donkey', 'mule', 'zebra', 'cow', 'bull', 'calf', 'pig', 'hog', 'boar',
  'sheep', 'lamb', 'goat', 'chicken', 'rooster', 'hen', 'duck', 'goose', 'geese', 'turkey',
  'pigeon', 'dove', 'crow', 'raven', 'eagle', 'hawk', 'falcon', 'owl', 'parrot', 'flamingo',
  'penguin', 'seagull', 'swan', 'sparrow', 'robin', 'peacock', 'ostrich', 'bird', 'snake',
  'cobra', 'python', 'viper', 'lizard', 'gecko', 'iguana', 'chameleon', 'turtle', 'tortoise',
  'alligator', 'crocodile', 'frog', 'toad', 'salamander', 'axolotl', 'fish', 'shark', 'whale',
  'dolphin', 'seal', 'walrus', 'octopus', 'squid', 'jellyfish', 'crab', 'lobster', 'shrimp',
  'starfish', 'bee', 'wasp', 'hornet', 'ant', 'spider', 'scorpion', 'beetle', 'butterfly',
  'moth', 'mosquito', 'fly', 'cockroach', 'worm', 'snail', 'slug', 'lion', 'tiger', 'leopard',
  'cheetah', 'jaguar', 'panther', 'cougar', 'elephant', 'rhino', 'hippo', 'giraffe', 'monkey',
  'ape', 'gorilla', 'chimp', 'chimpanzee', 'kangaroo', 'sloth', 'hedgehog', 'ferret', 'llama',
  'alpaca', 'camel', 'bat', 'platypus', 'capybara', 'dragon', 'unicorn', 'creature', 'animal',
  'pet', 'critter'
], true);

const TECH_DEVICE_REGEX = buildWordSetRegex([
  'router', 'modem', 'laptop', 'computer', 'desktop', 'pc', 'mac', 'macbook', 'chromebook',
  'tablet', 'ipad', 'phone', 'smartphone', 'iphone', 'android', 'monitor', 'screen', 'display',
  'keyboard', 'mouse', 'trackpad', 'webcam', 'camera', 'mic', 'microphone', 'speaker',
  'headphone', 'headset', 'earbud', 'airpod', 'charger', 'cable', 'cord', 'adapter', 'battery',
  'power bank', 'usb', 'flash drive', 'hard drive', 'ssd', 'server', 'motherboard', 'cpu',
  'gpu', 'chip', 'processor', 'printer', 'scanner', 'copier', 'projector', 'tv', 'television',
  'remote', 'console', 'controller', 'xbox', 'playstation', 'smartwatch', 'fitbit', 'drone',
  'robot', 'roomba', 'toaster', 'microwave', 'fridge', 'refrigerator', 'blender', 'kettle',
  'thermostat', 'alexa', 'siri', 'doorbell', 'gadget', 'hardware', 'device', 'machine', 'plug',
  'outlet', 'sensor'
], true);

const WEATHER_NATURE_REGEX = buildWordSetRegex([
  'rain', 'raining', 'rainy', 'drizzle', 'storm', 'stormy', 'thunderstorm', 'thunder',
  'lightning', 'wind', 'windy', 'breeze', 'gust', 'gale', 'hurricane', 'tornado', 'cyclone',
  'blizzard', 'snow', 'snowing', 'snowy', 'sleet', 'hail', 'ice', 'icy', 'frost', 'freeze',
  'freezing', 'fog', 'foggy', 'mist', 'misty', 'haze', 'cloud', 'cloudy', 'overcast', 'sun',
  'sunny', 'sunshine', 'sunlight', 'heatwave', 'humid', 'humidity', 'drought', 'flood',
  'flooding', 'rainbow', 'sky', 'skies', 'weather', 'forecast', 'climate', 'tree', 'leaf',
  'leaves', 'grass', 'flower', 'river', 'ocean', 'sea', 'lake', 'mountain', 'downpour',
  'shower', 'puddle', 'nature', 'forest', 'woods', 'stormcloud'
], true);

const ROLE_PERSON_REGEX = buildWordSetRegex([
  'intern', 'boss', 'manager', 'supervisor', 'director', 'ceo', 'cfo', 'cto', 'executive',
  'founder', 'president', 'vp', 'lead', 'teammate', 'coworker', 'colleague', 'employee',
  'worker', 'staff', 'hr', 'recruiter', 'assistant', 'secretary', 'janitor', 'custodian',
  'guard', 'barista', 'waiter', 'waitress', 'server', 'chef', 'cook', 'cashier', 'clerk',
  'driver', 'pilot', 'captain', 'mechanic', 'plumber', 'electrician', 'carpenter', 'engineer',
  'developer', 'programmer', 'designer', 'analyst', 'architect', 'scientist', 'researcher',
  'doctor', 'nurse', 'surgeon', 'dentist', 'therapist', 'pharmacist', 'teacher', 'professor',
  'instructor', 'tutor', 'coach', 'principal', 'dean', 'student', 'roommate', 'neighbor',
  'landlord', 'lawyer', 'attorney', 'judge', 'officer', 'cop', 'detective', 'agent', 'spy',
  'firefighter', 'paramedic', 'postman', 'mailman', 'courier', 'dj', 'artist', 'actor',
  'writer', 'editor', 'journalist', 'moderator', 'admin', 'host', 'referee', 'customer',
  'client', 'mentor', 'ta'
], true);

const COST_MONEY_REGEX =
  /[$€£¥]|\b(?:buck|bucks|dollar|dollars|cent|cents|penny|pennies|nickel|nickels|dime|dimes|quarter|quarters|price|prices|pricey|cost|costs|costly|cheap|cheaper|cheapest|expensive|free|budget|budgets|pay|paid|paying|payment|fee|fees|tax|taxes|refund|refunds|tip|tips|cash|credit|debit|spend|spent|spending|worth|value|discount|sale|bill|bills|invoice|salary|wage|bonus|profit|broke|afford|overpriced|priceless|zero-dollar|money)\b/i;

const BODY_PART_REGEX = buildWordSetRegex([
  'head', 'hair', 'face', 'forehead', 'brow', 'eyebrow', 'eye', 'eyelid', 'ear', 'nose',
  'nostril', 'cheek', 'mouth', 'lip', 'tooth', 'teeth', 'tongue', 'jaw', 'chin', 'neck',
  'throat', 'shoulder', 'arm', 'elbow', 'wrist', 'hand', 'palm', 'finger', 'thumb', 'nail',
  'knuckle', 'chest', 'rib', 'back', 'spine', 'waist', 'hip', 'stomach', 'belly', 'gut', 'leg',
  'thigh', 'knee', 'shin', 'calf', 'ankle', 'foot', 'feet', 'heel', 'toe', 'skin', 'bone',
  'muscle', 'heart', 'brain', 'lung', 'blood'
], true);

const CLOTHING_WEAR_REGEX = buildWordSetRegex([
  'shirt', 't-shirt', 'tee', 'blouse', 'sweater', 'hoodie', 'sweatshirt', 'cardigan', 'jacket',
  'coat', 'blazer', 'vest', 'suit', 'tuxedo', 'dress', 'skirt', 'pant', 'pants', 'trouser',
  'jean', 'jeans', 'short', 'shorts', 'sweatpant', 'sweatpants', 'legging', 'leggings',
  'pajama', 'pajamas', 'robe', 'uniform', 'apron', 'sock', 'shoe', 'sneaker', 'boot', 'sandal',
  'flip-flop', 'heel', 'slipper', 'hat', 'cap', 'beanie', 'helmet', 'crown', 'headband', 'scarf',
  'tie', 'bowtie', 'belt', 'glove', 'mitten', 'glasses', 'sunglasses', 'shade', 'goggle',
  'goggles', 'watch', 'ring', 'necklace', 'bracelet', 'earring', 'purse', 'backpack', 'bag',
  'pocket', 'zipper', 'button', 'sleeve', 'collar', 'outfit'
], true);

const SOUND_NOISE_REGEX = buildWordSetRegex([
  'sound', 'sounded', 'sounding', 'noise', 'noisy', 'loud', 'louder', 'loudest', 'quiet',
  'quieter', 'silence', 'silent', 'beep', 'beeped', 'beeping', 'buzz', 'buzzed', 'buzzing',
  'hum', 'hummed', 'humming', 'rattle', 'rattled', 'rattling', 'click', 'clicked', 'clicking',
  'clack', 'clatter', 'bang', 'boom', 'crash', 'thud', 'thump', 'pop', 'snap', 'crack', 'creak',
  'squeak', 'screech', 'shriek', 'scream', 'screamed', 'yell', 'yelled', 'shout', 'shouted',
  'whisper', 'whispered', 'whispering', 'murmur', 'mumble', 'groan', 'sigh', 'gasp', 'laugh',
  'giggle', 'chuckle', 'snort', 'cough', 'sneeze', 'clap', 'applaud', 'echo', 'ring', 'ringing',
  'chime', 'ding', 'ping', 'siren', 'alarm', 'static', 'hiss', 'roar', 'rumble', 'splash',
  'drip', 'tick', 'ticking', 'honk', 'whistle', 'howl', 'bark', 'meow', 'chirp', 'music',
  'voice'
], true);

const SLEEP_FATIGUE_REGEX = buildWordSetRegex([
  'sleep', 'sleeping', 'sleepy', 'slept', 'asleep', 'nap', 'napping', 'napped', 'snooze',
  'doze', 'dozed', 'yawn', 'yawning', 'yawned', 'dream', 'dreamed', 'dreaming', 'nightmare',
  'insomnia', 'awake', 'wide awake', 'wake', 'woke', 'woken', 'tired', 'exhausted', 'fatigue',
  'fatigued', 'drowsy', 'groggy', 'sluggish', 'weary', 'drained', 'burnt out', 'burnout',
  'bedtime', 'pillow', 'blanket', 'mattress', 'bed', 'snore', 'snoring', 'rest', 'resting',
  'rested', 'blackout', 'pass out', 'passed out'
], true);

const TRANSIT_VEHICLE_REGEX = buildWordSetRegex([
  'car', 'truck', 'van', 'suv', 'sedan', 'jeep', 'taxi', 'cab', 'uber', 'lyft', 'bus', 'buses',
  'shuttle', 'tram', 'trolley', 'streetcar', 'subway', 'metro', 'train', 'rail', 'railway',
  'monorail', 'bike', 'bicycle', 'scooter', 'e-scooter', 'skateboard', 'motorcycle', 'moped',
  'boat', 'ship', 'ferry', 'yacht', 'kayak', 'canoe', 'plane', 'airplane', 'jet', 'helicopter',
  'flight', 'airport', 'runway', 'station', 'terminal', 'platform', 'highway', 'freeway',
  'interstate', 'road', 'street', 'lane', 'traffic', 'commute', 'commuting', 'commuter', 'drive',
  'driving', 'drove', 'ride', 'riding', 'rode', 'travel', 'trip', 'journey', 'wheel', 'tire',
  'engine', 'pedal', 'brake', 'steering', 'seatbelt', 'transit', 'cart', 'vehicle', 'parked',
  'parking'
], true);

const EMOTION_FEELING_REGEX = buildWordSetRegex([
  'happy', 'glad', 'joyful', 'joy', 'excited', 'thrilled', 'ecstatic', 'elated', 'delighted',
  'cheerful', 'proud', 'pride', 'confident', 'hopeful', 'relieved', 'relief', 'calm', 'calmly',
  'peaceful', 'relaxed', 'chill', 'content', 'grateful', 'thankful', 'amused', 'sad',
  'unhappy', 'miserable', 'depressed', 'gloomy', 'disappointed', 'heartbroken', 'lonely',
  'bored', 'angry', 'mad', 'furious', 'enraged', 'annoyed', 'irritated', 'frustrated', 'salty',
  'grumpy', 'bitter', 'jealous', 'envious', 'scared', 'afraid', 'frightened', 'terrified',
  'anxious', 'nervous', 'stressed', 'worried', 'panic', 'panicked', 'panicking', 'dread',
  'horrified', 'shocked', 'surprised', 'confused', 'bewildered', 'stunned', 'awkward',
  'embarrassed', 'ashamed', 'guilty', 'regret', 'disgusted', 'uneasy', 'suspicious',
  'paranoid', 'overwhelmed', 'dramatic', 'mood', 'feeling', 'emotion'
], false);

const IMPERATIVE_STARTER_REGEX =
  /^(?:never|always|just|please|simply|do not|don['’]?t|stop|start|keep|hold|blame|hide|run|walk|leave|stay|check|read|write|open|close|click|press|turn|switch|unplug|restart|reboot|delete|erase|forget|ignore|pretend|smile|nod|ask|tell|say|warn|trust|avoid|skip|take|give|bring|send|call|lock|cover|fix|break|burn|throw|buy|sell|save|wait|listen|watch|look|make|use|put|grab|drink|eat|wear|clean|wash|pack|move|jump|sit|stand|sleep|wake|pay|try|drop|quit|deny|admit|smile|act|relax|panic|fake|pick|choose|show|pray)\b/i;

const CHECKERS = {
  time_ref: {
    check: (t) => TIME_REGEX.test(t),
    reason: 'Include a time of day or day of the week (e.g. midnight, Tuesday, 3am).'
  },
  number_word: {
    check: (t) => NUMBER_WORD_REGEX.test(t),
    reason: 'Include a number as digits (e.g. 42) or a number word (e.g. two, zero).'
  },
  location: {
    check: (t) => LOCATION_REGEX.test(t),
    reason: 'Mention a place or room (e.g. kitchen, campus, library, Mars, office).'
  },
  ing_verb: {
    check: (t) => {
      const matches = t.toLowerCase().match(/\b[a-z]{2,}ing\b/g) || [];
      return matches.some((w) => !NON_ACTION_ING_WORDS.has(w));
    },
    reason: 'Include an action word ending in "-ing" (e.g. running, pretending, hiding).'
  },
  food_drink: {
    check: (t) => FOOD_DRINK_REGEX.test(t),
    reason: 'Mention any food or drink (e.g. coffee, pizza, bagel, tea, water).'
  },
  question_tone: {
    check: (t) => /[a-z0-9].*\?/i.test(t),
    reason: 'Phrase part of your answer as a question ending with "?".'
  },
  two_part: {
    check: (t) => /\S,\s+\S/.test(t),
    reason: 'Include a comma (",") separating two parts of your sentence.'
  },
  short_punch: {
    check: (t) => {
      const words = t.trim().split(/\s+/).filter(Boolean);
      return words.length >= 1 && words.length <= 5;
    },
    reason: 'Keep your entire answer to 5 words or fewer.'
  },
  color_ref: {
    check: (t) => COLOR_REGEX.test(t),
    reason: 'Include a specific color word (e.g. red, neon, blue, gold, black).'
  },
  animal_ref: {
    check: (t) => ANIMAL_REGEX.test(t),
    reason: 'Include an animal or creature (e.g. cat, dog, raccoon, pigeon, bird).'
  },
  tech_device: {
    check: (t) => TECH_DEVICE_REGEX.test(t),
    reason: 'Mention a hardware item or gadget (e.g. router, laptop, phone, printer, toaster).'
  },
  weather_nature: {
    check: (t) => WEATHER_NATURE_REGEX.test(t),
    reason: 'Include a weather or nature word (e.g. rain, fog, wind, storm, sun).'
  },
  role_person: {
    check: (t) => ROLE_PERSON_REGEX.test(t),
    reason: 'Reference a specific job or role (e.g. intern, boss, janitor, barista, professor).'
  },
  alliteration: {
    check: (t) => {
      const words = (t.toLowerCase().match(/\b[a-z]+\b/g) || []);
      for (let i = 0; i < words.length - 1; i++) {
        if (words[i][0] === words[i + 1][0]) return true;
      }
      return false;
    },
    reason: 'Use at least two consecutive words starting with the same letter (e.g. "pure panic").'
  },
  past_tense_story: {
    check: (t) =>
      /^(?:i|we)\s+(?:[a-z]+\s+)?(?:[a-z]+ed|went|saw|was|were|had|did|made|got|took|came|gave|found|thought|told|knew|left|felt|put|kept|ran|wrote|forgot|broke|bought|sent|built|caught|heard|held|lost|met|paid|read|said|sat|slept|spoke|spent|stood|taught|won|wore)\b/i.test(
        t.trim()
      ),
    reason: 'Start your answer with a past-tense action ("I ...ed" or "We ...ed").'
  },
  exclamation_urgency: {
    check: (t) => t.trim().length >= 2 && t.trim().endsWith('!'),
    reason: 'End your answer with an exclamation mark (!).'
  },
  cost_money: {
    check: (t) => COST_MONEY_REGEX.test(t),
    reason: 'Mention money, a price, or a cost (e.g. $5, budget, free, bucks, pricey).'
  },
  body_part: {
    check: (t) => BODY_PART_REGEX.test(t),
    reason: 'Include a body part naturally (e.g. eyes, hands, elbow, knee, head).'
  },
  clothing_wear: {
    check: (t) => CLOTHING_WEAR_REGEX.test(t),
    reason: 'Mention an item of clothing or accessory (e.g. hoodie, socks, jacket, glasses).'
  },
  sound_noise: {
    check: (t) => SOUND_NOISE_REGEX.test(t),
    reason: 'Describe a sound or noise (e.g. beep, rattle, buzz, whisper, silence).'
  },
  sleep_fatigue: {
    check: (t) => SLEEP_FATIGUE_REGEX.test(t),
    reason: 'Reference sleep, tiredness, or dreams (e.g. nap, sleep, dream, tired, awake).'
  },
  transit_vehicle: {
    check: (t) => TRANSIT_VEHICLE_REGEX.test(t),
    reason: 'Mention travel, transit, or a vehicle (e.g. bus, train, car, traffic, wheel).'
  },
  superlative_est: {
    check: (t) => {
      const lower = t.toLowerCase();
      if (/\bworst\b/.test(lower)) return true;
      const matches = lower.match(/\b[a-z]{2,}est\b/g) || [];
      return matches.some((w) => !NON_SUPERLATIVE_EST_WORDS.has(w));
    },
    reason: 'Use an "-est" superlative word (e.g. worst, fastest, weirdest, strangest).'
  },
  parenthetical_aside: {
    check: (t) => /\([^()\n]{2,}\)/.test(t),
    reason: 'Include a side note inside parentheses, like "(just saying)".'
  },
  hyphenated_phrase: {
    check: (t) => /\b[a-z0-9]+-[a-z0-9]+\b/i.test(t),
    reason: 'Include at least one hyphenated word (e.g. last-minute, half-baked).'
  },
  emotion_feeling: {
    check: (t) => EMOTION_FEELING_REGEX.test(t),
    reason: 'Name a clear emotion or mood (e.g. calm, panicked, proud, awkward).'
  },
  plural_team_we: {
    check: (t) =>
      /\b(?:we|we're|we've|we'll|we'd|us|our|ours|ourselves)\b/i.test(t) &&
      !/\b(?:i|i'm|i've|i'll|i'd|me|my|mine|myself)\b/i.test(t),
    reason: 'Use group words ("we", "us", "our") and avoid singular "I", "me", or "my".'
  },
  imperative_command: {
    check: (t) => IMPERATIVE_STARTER_REGEX.test(t.trim()),
    reason: 'Start with a direct command or advice verb (e.g. "Never...", "Always...", "Blame...").'
  },
  quoted_words: {
    check: (t) => /"[^"\n]{1,}"|“[^”\n]{1,}”|(?:^|[\s(])'[^'\n]{2,}'(?:$|[\s).,!?;:])/.test(t),
    reason: 'Put at least one word or phrase inside quotation marks (e.g. "mostly harmless").'
  }
};

/**
 * Validate whether a Saboteur submission satisfies the round's secret constraint.
 * Custom deck constraints (whose id is not in CHECKERS) pass automatically so user-authored
 * free-text rules never falsely block a submission.
 *
 * @param {Object|null} constraint
 * @param {string} content
 * @returns {{ valid: boolean, checkable: boolean, reason: string|null }}
 */
function validateConstraint(constraint, content) {
  const clean = typeof content === 'string' ? content.trim() : '';
  if (!clean) {
    return { valid: false, checkable: true, reason: 'Answer cannot be empty.' };
  }
  if (!constraint || !constraint.id || !CHECKERS[constraint.id]) {
    return { valid: true, checkable: false, reason: null };
  }
  const checker = CHECKERS[constraint.id];
  const passed = checker.check(clean);
  return {
    valid: passed,
    checkable: true,
    reason: passed ? null : checker.reason
  };
}

module.exports = {
  SABOTEUR_CONSTRAINTS,
  validateConstraint
};
